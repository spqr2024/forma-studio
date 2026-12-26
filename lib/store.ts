import { DatabaseSync } from "node:sqlite";
import { quote, invalid } from "./quote.ts";
type Row = Record<string, string | number>;
let db: DatabaseSync | undefined;
export async function query(
  sql: string,
  ...params: (string | number)[]
): Promise<Row[]> {
  const url = process.env.LIBSQL_URL;
  if (!url) {
    if (!db) {
      db = new DatabaseSync(
        (process.env.DB_DIRECTORY || ".") +
          "/" +
          (process.env.DEMO_MODE === "true" ? "demo.sqlite" : "forma.sqlite"),
      );
      db.exec("PRAGMA busy_timeout=5000; PRAGMA journal_mode=WAL");
    }
    return db.prepare(sql).all(...params) as Row[];
  }
  if (!url.startsWith("https://") || !process.env.LIBSQL_TOKEN)
    throw Error("Invalid storage configuration");
  const result = await fetch(url + "/v2/pipeline", {
    method: "POST",
    cache: "no-store",
    signal: AbortSignal.timeout(8000),
    headers: {
      Authorization: "Bearer " + process.env.LIBSQL_TOKEN,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      requests: [
        {
          type: "execute",
          stmt: {
            sql,
            args: params.map((p) => ({
              type: typeof p === "number" ? "integer" : "text",
              value: String(p),
            })),
          },
        },
        { type: "close" },
      ],
    }),
  });
  const { cols, rows } = (await result.json()).results[0].response.result;
  return rows.map((row: { value: string }[]) =>
    Object.fromEntries(row.map((v, i) => [cols[i].name, v.value])),
  );
}
export async function init() {
  await query(
    "CREATE TABLE IF NOT EXISTS leads(id INTEGER PRIMARY KEY AUTOINCREMENT,key TEXT UNIQUE,body TEXT,event TEXT,state TEXT DEFAULT 'queued',due INTEGER DEFAULT 0,attempt INTEGER DEFAULT 0,log TEXT DEFAULT '')",
  );
  await query(
    "CREATE TABLE IF NOT EXISTS receiver(key TEXT PRIMARY KEY,event TEXT)",
  );
}
export async function accept(data: unknown) {
  const b = ((typeof data === "object" && data) || {}) as Record<
    string,
    unknown
  >;
  const errors = invalid(b);
  if (errors.length) return { status: 422, errors };
  await init();
  const [estimate_min_usd, estimate_max_usd] = quote(
    b.service,
    b.area_m2,
    b.package,
  )!;
  const key = String(b.request_id);
  const body = JSON.stringify(b, Object.keys(b).sort());
  const event = JSON.stringify({
    ...JSON.parse(body),
    event_id: key,
    source: "forma",
    created_at: new Date().toISOString(),
    estimate_min_usd,
    estimate_max_usd,
  });
  const [added] = await query(
    "INSERT INTO leads(key,body,event) VALUES(?,?,?) ON CONFLICT(key) DO NOTHING RETURNING id",
    key,
    body,
    event,
  );
  const row =
    added ?? (await query("SELECT id,body FROM leads WHERE key=?", key))[0];
  if (!added && row.body !== body) return { status: 409 };
  return {
    status: added ? 201 : 200,
    lead_id: "F-" + String(row.id).padStart(5, "0"),
    state: "saved",
  };
}
export async function retryManual(id: number) {
  await init();
  return query(
    "UPDATE leads SET attempt=0,due=0,state='queued',log=log||? WHERE id=? AND state='manual' RETURNING id",
    new Date().toISOString() + " operator retry\n",
    id,
  );
}
export async function deliver(now = Date.now()) {
  await init();
  const [job] = await query(
    "UPDATE leads SET state='sending',attempt=attempt+1,due=? WHERE id=(SELECT id FROM leads WHERE state IN ('queued','retry','sending') AND due<=? ORDER BY due,id LIMIT 1) RETURNING *",
    now + 30000,
    now,
  );
  if (!job) return false;
  const { WEBHOOK_URL: url, WEBHOOK_SECRET: secret } = process.env;
  let ok = false;
  try {
    if (url) {
      if (!secret) throw Error("Missing secret");
      const res = await fetch(url, {
        method: "POST",
        headers: {
          "x-webhook-secret": secret,
          "content-type": "application/json",
        },
        body: String(job.event),
        signal: AbortSignal.timeout(5000),
        redirect: "error",
      });
      ok = [200, 202].includes(res.status);
    } else {
      await query(
        "INSERT OR IGNORE INTO receiver VALUES(?,?)",
        job.key,
        job.event,
      );
      ok = true;
    }
  } catch {}
  const state = ok ? "sent" : Number(job.attempt) >= 8 ? "manual" : "retry";
  await query(
    "UPDATE leads SET state=?,due=?,log=log||? WHERE key=? AND attempt=?",
    state,
    now + Math.min(3600000, 5000 * 2 ** Math.min(10, Number(job.attempt) - 1)),
    new Date(now).toISOString() +
      " " +
      (url ? "webhook" : "local") +
      " " +
      state +
      "\n",
    job.key,
    job.attempt,
  );
  return true;
}
