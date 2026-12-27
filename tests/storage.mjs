import test from "node:test";
import assert from "node:assert/strict";
import { createServer } from "node:http";
import { mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { accept, query, deliver, retryManual } from "../lib/store.ts";
process.chdir(mkdtempSync(join(tmpdir(), "forma-")));
delete process.env.LIBSQL_URL;
delete process.env.DB_DIRECTORY;
test("outage and restart-safe retry", async () => {
  let restored = false,
    received;
  const server = createServer(async (req, res) => {
    let raw = "";
    for await (const chunk of req) raw += chunk;
    if (restored && req.headers["x-webhook-secret"] === "test")
      received = JSON.parse(raw);
    res.writeHead(received ? 202 : 503);
    res.end(
      received
        ? JSON.stringify({ status: "accepted", event_id: received.event_id })
        : "",
    );
  });
  await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve));
  try {
    process.env.WEBHOOK_URL = "http://127.0.0.1:" + server.address().port;
    process.env.WEBHOOK_SECRET = "test";
    const b = {
      name: "Alex",
      email: "a@example.org",
      area_m2: 80,
      service: "interior",
      package: "extended",
      timeline: "within_30_days",
      locale: "en",
      consent: true,
      request_id: crypto.randomUUID(),
    };
    assert.equal((await accept(b)).status, 201);
    await deliver(1000);
    assert.equal((await query("select state from leads"))[0].state, "retry");
    restored = true;
    assert.equal(await deliver(5999), false);
    await deliver(6700);
    assert.equal(received.event_id, b.request_id);
    assert.equal(received.estimate_max_usd, 3450);
    assert.equal((await query("select state from leads"))[0].state, "sent");
    restored = false;
    received = undefined;
    const pending = await accept({ ...b, request_id: crypto.randomUUID() });
    const id = Number(pending.lead_id.slice(2));
    for (let n = 1; n <= 8; n++) assert.equal(await deliver(1000000 * n), true);
    assert.equal(await deliver(9000000), false);
    assert.equal(
      (await query("select state from leads where id=?", id))[0].state,
      "manual",
    );
    assert.equal((await retryManual(id)).length, 1);
    assert.equal((await retryManual(id)).length, 0);
    restored = true;
    await deliver(9000001);
    assert.equal(
      (await query("select state from leads where id=?", id))[0].state,
      "sent",
    );
  } finally {
    server.close();
  }
});
test("remote pipeline contract via stub", async () => {
  const original = global.fetch;
  try {
    process.env.LIBSQL_URL = "https://storage.example";
    process.env.LIBSQL_TOKEN = "test-only";
    global.fetch = async (url, opts) => {
      assert.equal(url, "https://storage.example/v2/pipeline");
      assert.equal(opts.headers.Authorization, "Bearer test-only");
      assert.deepEqual(JSON.parse(opts.body).requests[0].stmt.args, [
        { type: "integer", value: "7" },
      ]);
      return Response.json({
        results: [
          {
            response: {
              result: {
                cols: [{ name: "id" }],
                rows: [[{ type: "integer", value: "7" }]],
              },
            },
          },
        ],
      });
    };
    assert.deepEqual(await query("select ? as id", 7), [{ id: "7" }]);
  } finally {
    global.fetch = original;
    delete process.env.LIBSQL_URL;
    delete process.env.LIBSQL_TOKEN;
  }
});
