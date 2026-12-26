import { existsSync } from "node:fs";
import { limiter } from "./lib/limits.ts";
import next from "next";
import { createServer } from "node:http";
import { deliver } from "./lib/store.ts";
if (existsSync(".env")) process.loadEnvFile();
const port = Number(process.env.PORT || 3000);
const app = next({ dev: false, hostname: "localhost", port });
await app.prepare();
const handle = app.getRequestHandler();
const allow = limiter();
const host = process.env.BIND_HOST || "127.0.0.1";
createServer((req, res) => {
  if (req.method === "POST") {
    const source =
      (process.env.TRUST_PROXY === "true" && req.headers["x-real-ip"]) ||
      req.socket.remoteAddress;
    if (!allow(String(source))) {
      res.writeHead(429, {
        "Retry-After": "60",
        "Content-Type": "application/json",
        "Cache-Control": "no-store",
      });
      res.end(JSON.stringify({ errors: ["limit"] }));
      return;
    }
  }
  handle(req, res);
}).listen(port, host, () => console.log("Forma http://127.0.0.1:" + port));
async function worker() {
  try {
    for (let i = 0; i < 20 && (await deliver()); i++);
  } catch {
    console.error("Outbox unavailable");
  }
  setTimeout(worker, 1500);
}
worker();
