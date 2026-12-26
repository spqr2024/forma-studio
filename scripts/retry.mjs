import { retryManual } from "../lib/store.ts";
import { existsSync } from "node:fs";
if (existsSync(".env")) process.loadEnvFile();
const n = process.argv[2]?.match(/^F-(\d+)$/);
if (!n || !process.env.WEBHOOK_URL || !process.env.WEBHOOK_SECRET)
  throw Error("Configure webhook first. Usage: pnpm retry F-00001");
console.log(
  (await retryManual(Number(n[1]))).length
    ? "Requeued"
    : "No matching manual entry",
);
