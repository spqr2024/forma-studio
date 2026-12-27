import { transmit } from "./delivery.ts";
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
  await migrate();
}
const columns: Record<string, string> = {
  error_kind: "TEXT DEFAULT ''",
  http_status: "INTEGER DEFAULT 0",
  last_attempt: "INTEGER DEFAULT 0",
  reason: "TEXT DEFAULT ''",
  manual_reason: "TEXT DEFAULT ''",
  lease: "TEXT DEFAULT ''",
  total_attempts: "INTEGER DEFAULT 0",
  destination: "TEXT DEFAULT ''",
};
let ready = "";
async function migrate() {
  const target = process.env.LIBSQL_URL || "sqlite";
  if (ready === target) return;
  const names = async () =>
    new Set((await query("PRAGMA table_info(leads)")).map((r) => r.name));
  const present = await names();
  for (const [name, type] of Object.entries(columns)) {
    if (present.has(name)) continue;
    try {
      await query("ALTER TABLE leads ADD COLUMN " + name + " " + type);
    } catch (e) {
      if (!(await names()).has(name)) throw e;
    }
  }
  await query(
    "UPDATE leads SET total_attempts=attempt WHERE total_attempts<attempt",
  );
  await query("CREATE INDEX IF NOT EXISTS queue_due ON leads(state,due,id)");
  await query(
    "CREATE TABLE IF NOT EXISTS history(seq INTEGER PRIMARY KEY,lead INTEGER,state TEXT,at_ms INTEGER,attempt INTEGER,error_kind TEXT,http_status INTEGER,reason TEXT)",
  );
  await query("CREATE INDEX IF NOT EXISTS history_lead ON history(lead,seq)");
  for (const action of ["INSERT", "UPDATE OF state"]) {
    await query(
      "CREATE TRIGGER IF NOT EXISTS record_" +
        action.split(" ")[0] +
        " AFTER " +
        action +
        " ON leads BEGIN INSERT INTO history(lead,state,at_ms,attempt,error_kind,http_status,reason) VALUES(NEW.id,NEW.state,CAST((julianday('now')-2440587.5)*86400000 AS INTEGER),NEW.total_attempts,NEW.error_kind,NEW.http_status,NEW.reason); END",
    );
  }
  await query(
    "INSERT INTO history(lead,state,at_ms,attempt,reason) SELECT id,state,?,total_attempts,'Migration snapshot' FROM leads WHERE NOT EXISTS(SELECT 1 FROM history WHERE lead=leads.id)",
    Date.now(),
  );
  ready = target;
}
function destination() {
  return (
    process.env.DELIVERY_MODE ||
    (process.env.WEBHOOK_URL ? "leadflow" : "local")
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
    "INSERT INTO leads(key,body,event,destination) VALUES(?,?,?,?) ON CONFLICT(key) DO NOTHING RETURNING id",
    key,
    body,
    event,
    destination(),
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
    "UPDATE leads SET attempt=0,due=0,state='queued',manual_reason='',reason='Operator retry',error_kind='',http_status=0,log=log||? WHERE id=? AND state='manual' RETURNING id",
    new Date().toISOString() + " operator retry\n",
    id,
  );
}
export async function deliver(now = Date.now()) {
  await init();
  const lease = crypto.randomUUID();
  const [job] = await query(
    "UPDATE leads SET state='sending',attempt=attempt+1,total_attempts=total_attempts+1,last_attempt=?,lease=?,due=?,destination=CASE WHEN destination='' THEN ? ELSE destination END,log=log||CASE WHEN state='sending' THEN 'expired lease recovered ' ELSE '' END WHERE id=(SELECT id FROM leads WHERE state IN ('queued','retry','sending') AND due<=? ORDER BY due,id LIMIT 1) RETURNING *",
    now,
    lease,
    now + 30000,
    destination(),
    now,
  );
  if (!job) return false;
  let result: Awaited<ReturnType<typeof transmit>>;
  if (job.destination === "local") {
    await query(
      "INSERT OR IGNORE INTO receiver VALUES(?,?)",
      job.key,
      job.event,
    );
    result = { error: "", reason: "", code: 0, retry: false };
  } else {
    result = await transmit(
      job.destination === "leadflow" ? process.env.WEBHOOK_URL : undefined,
      process.env.WEBHOOK_SECRET,
      String(job.event),
      String(job.key),
      now,
    );
  }
  const n = Number(job.attempt);
  const state = !result.error
    ? "sent"
    : result.retry && n < 8
      ? "retry"
      : "manual";
  const wait = Math.min(
    3600000,
    Math.round(5000 * 2 ** Math.min(n - 1, 10) * (1 + Math.random() * 0.12)),
  );
  const due = state === "retry" ? now + Math.max(wait, result.after || 0) : 0;
  const manual =
    state === "manual"
      ? (result.retry ? "Attempts exhausted: " : "") + result.reason
      : "";
  await query(
    "UPDATE leads SET state=?,due=?,lease='',error_kind=?,http_status=?,reason=?,manual_reason=?,log=log||? WHERE key=? AND state='sending' AND lease=?",
    state,
    due,
    result.error,
    result.code,
    result.reason,
    manual,
    new Date(now).toISOString() +
      " " +
      job.destination +
      " " +
      state +
      " " +
      result.error +
      "\n",
    job.key,
    lease,
  );
  return true;
}
