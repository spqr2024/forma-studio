import { existsSync } from "node:fs";
import { DatabaseSync } from "node:sqlite";
if (existsSync(".env")) process.loadEnvFile();
if (process.env.DEMO_MODE !== "true" || process.env.LIBSQL_URL)
  throw Error("Local demo only");
const db = new DatabaseSync((process.env.DB_DIRECTORY || ".") + "/demo.sqlite");
db.exec(
  "BEGIN IMMEDIATE; DROP TABLE IF EXISTS history; DROP TABLE IF EXISTS leads; DROP TABLE IF EXISTS receiver; COMMIT",
);
db.close();
