import { createServer } from "node:http";
import { readFile } from "node:fs/promises";
import { extname, resolve, sep } from "node:path";
import { pathToFileURL } from "node:url";
export const prefix = (process.env.PAGES_PREFIX ?? "/forma-studio").replace(
  /\/$/,
  "",
);
const root = resolve("dist");
const types = {
  ".html": "text/html; charset=utf-8",
  ".svg": "image/svg+xml",
  ".webp": "image/webp",
  ".jpg": "image/jpeg",
  ".woff2": "font/woff2",
  ".js": "text/javascript",
  ".css": "text/css",
};
export function server() {
  return createServer(async (req, res) => {
    try {
      const path = new URL(req.url, "http://localhost").pathname;
      if (path === prefix) {
        res.writeHead(302, { Location: prefix + "/" });
        return res.end();
      }
      if (!path.startsWith(prefix + "/") || req.method !== "GET") throw Error();
      const file = resolve(
        root,
        path.slice(prefix.length + 1) +
          (path.endsWith("/") ? "index.html" : ""),
      );
      if (!file.startsWith(root + sep) || !types[extname(file)]) throw Error();
      const content = await readFile(file);
      res.writeHead(200, { "Content-Type": types[extname(file)] });
      res.end(content);
    } catch {
      res.writeHead(404);
      res.end("Not found");
    }
  });
}
if (
  process.argv[1] &&
  import.meta.url === pathToFileURL(process.argv[1]).href
) {
  const port = Number(process.env.PORT || 4173);
  server().listen(port, "127.0.0.1", () =>
    console.log("http://127.0.0.1:" + port + prefix + "/"),
  );
}
