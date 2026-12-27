import test from "node:test";
import assert from "node:assert/strict";
import { mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { spawnSync } from "node:child_process";
import { query, init, accept, deliver } from "../lib/store.ts";
import { transmit, retryAfter } from "../lib/delivery.ts";
delete process.env.LIBSQL_URL;
process.env.DB_DIRECTORY = mkdtempSync(join(tmpdir(), "forma-upgrade-"));
process.env.DELIVERY_MODE = "leadflow";
process.env.WEBHOOK_URL = "http://localhost:9999";
process.env.WEBHOOK_SECRET = "test";
const data = {
  request_id: crypto.randomUUID(),
  name: "Synthetic",
  email: "demo@example.org",
  service: "consultation",
  area_m2: null,
  package: null,
  timeline: "flexible",
  locale: "uk",
  consent: true,
};
const original = global.fetch;
test("migration, parallel claims, restart and stale completion", async () => {
  await query(
    "CREATE TABLE leads(id INTEGER PRIMARY KEY AUTOINCREMENT,key TEXT UNIQUE,body TEXT,event TEXT,state TEXT DEFAULT 'queued',due INTEGER DEFAULT 0,attempt INTEGER DEFAULT 0,log TEXT DEFAULT '')",
  );
  await query(
    "INSERT INTO leads(key,event,state,attempt) VALUES('legacy','{}','sent',3)",
  );
  await init();
  assert.equal(
    (await query("select total_attempts from leads"))[0].total_attempts,
    3,
  );
  await accept(data);
  const path = new URL("../lib/store.ts", import.meta.url).href;
  const child = spawnSync(
    process.execPath,
    [
      "--input-type=module",
      "-e",
      `import {deliver} from '${path}';global.fetch=()=>process.exit(23);await deliver(1)`,
    ],
    { timeout: 12000 },
  );
  assert.equal(child.status, 23, child.stderr?.toString());
  assert.equal(await deliver(30000), false);
  let finish;
  const pending = new Promise((resolve) => {
    finish = resolve;
  });
  global.fetch = () => pending;
  try {
    const stale = deliver(30002);
    await new Promise((resolve) => setImmediate(resolve));
    global.fetch = async (url, opts) => {
      assert.equal(JSON.parse(opts.body).event_id, data.request_id);
      return Response.json({ status: "duplicate", event_id: data.request_id });
    };
    assert.equal(await deliver(30003), false);
    assert.deepEqual(
      (await Promise.all([deliver(61000), deliver(61000)])).sort(),
      [false, true],
    );
    finish(new Response("", { status: 503 }));
    await stale;
    const [row] = await query(
      "select * from leads where key=?",
      data.request_id,
    );
    assert.equal(row.state, "sent");
    assert.equal(row.total_attempts, 3);
    assert.equal(
      (await query("select * from history where lead=?", row.id)).length,
      5,
    );
  } finally {
    global.fetch = original;
  }
});
test("classified errors, matching receipts and Retry-After", async () => {
  try {
    for (const [status, kind, retry] of [
      [401, "authentication", false],
      [403, "authentication", false],
      [400, "validation", false],
      [422, "validation", false],
      [409, "conflict", false],
      [429, "rate_limit", true],
      [503, "server", true],
      [202, "unknown", true],
      [200, "unknown", true],
    ]) {
      global.fetch = async () =>
        Response.json(
          { event_id: "wrong", status: "accepted" },
          { status, headers: { "Retry-After": "120" } },
        );
      const r = await transmit(process.env.WEBHOOK_URL, "test", "{}", "id", 0);
      assert.deepEqual([r.error, r.retry], [kind, retry]);
      if (status === 429) assert.equal(r.after, 120000);
    }
    assert.equal(retryAfter(new Date(60000).toUTCString(), 1000), 59000);
    for (const name of ["TimeoutError", "TypeError"]) {
      global.fetch = async () => {
        throw new DOMException("sensitive", name);
      };
      const r = await transmit(process.env.WEBHOOK_URL, "test", "{}", "id", 0);
      assert.equal(r.error, name === "TimeoutError" ? "timeout" : "network");
      assert.ok(!r.reason.includes("sensitive"));
    }
    delete process.env.WEBHOOK_URL;
    await accept({ ...data, request_id: crypto.randomUUID() });
    await deliver();
    assert.equal(
      (await query("select error_kind from leads where state='manual'"))[0]
        .error_kind,
      "configuration",
    );
  } finally {
    global.fetch = original;
  }
});

test("delivery policy persists status, rate limit, safe diagnostics and immutable event", async () => {
  process.env.WEBHOOK_URL = "http://localhost:9999";
  const request_id = crypto.randomUUID();
  await accept({ ...data, request_id });
  let status = 429;
  const events = [];
  global.fetch = async (_, opts) => {
    events.push(opts.body);
    return Response.json(
      { detail: "private@example.org" },
      { status, headers: { "Retry-After": "120" } },
    );
  };
  try {
    const row = async () =>
      (await query("select * from leads where key=?", request_id))[0];
    await deliver(2000);
    assert.equal((await row()).due, 122000);
    assert.equal(await deliver(121999), false);
    status = 401;
    await deliver(122000);
    const r = await row();
    assert.equal(r.state, "manual");
    assert.equal(r.http_status, 401);
    assert.equal(r.error_kind, "authentication");
    assert.equal(r.due, 0);
    assert.equal(r.total_attempts, 2);
    assert.equal(events[0], events[1]);
    assert.ok(!JSON.stringify(r).includes("private@example.org"));
    assert.ok(r.manual_reason);
    assert.equal(await deliver(9999999), false);
  } finally {
    global.fetch = original;
  }
});
