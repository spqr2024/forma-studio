import { build } from "esbuild";
import { mkdir, copyFile, writeFile, cp } from "node:fs/promises";
import { resolve } from "node:path";
import { pathToFileURL } from "node:url";
const prefix = (process.env.PAGES_PREFIX ?? "/forma-studio").replace(/\/$/, "");
if (
  !/^(\/[A-Za-z0-9_.-]+)?$/.test(prefix) ||
  prefix === "/.." ||
  prefix === "/."
)
  throw Error("Invalid Pages prefix");
const out = "dist";
const origin = process.env.PAGES_ORIGIN
  ? new URL(process.env.PAGES_ORIGIN).origin
  : "";
const shared = {
  bundle: true,
  jsx: "automatic",
  alias: { "next/navigation": resolve("showcase/navigation.ts") },
  define: {
    "process.env.NODE_ENV": '"production"',
    "process.env.NEXT_PUBLIC_SHOWCASE": '"true"',
    "process.env.NEXT_PUBLIC_SITE_PREFIX": JSON.stringify(prefix),
    "process.env.SITE_URL": JSON.stringify(origin + prefix),
  },
};
await mkdir(out, { recursive: true });
await cp("public", out, { recursive: true });
await copyFile("app/icon.svg", out + "/icon.svg");
await copyFile("cover.jpg", out + "/cover.jpg");
await writeFile(out + "/.nojekyll", "");
for (const pkg of ["react", "react-dom", "scheduler"])
  await copyFile(
    "node_modules/" + pkg + "/LICENSE",
    out + "/" + pkg + "-LICENSE.txt",
  );
await build({
  ...shared,
  entryPoints: ["showcase/client.tsx"],
  minify: true,
  format: "esm",
  outfile: out + "/site.js",
  loader: { ".woff2": "file", ".woff": "file" },
  assetNames: "fonts/[name]-[hash]",
});
await build({
  ...shared,
  platform: "node",
  external: ["react", "react-dom", "react/*", "react-dom/*"],
  entryPoints: ["showcase/render.tsx"],
  format: "esm",
  outfile: "tmp-render.mjs",
});
const { routes, render } = await import(
  pathToFileURL(resolve("tmp-render.mjs"))
);
const escape = (str) =>
  str
    .replaceAll("&", "&amp;")
    .replaceAll('"', "&quot;")
    .replaceAll("<", "&lt;");
for (const locale of ["en", "uk"]) {
  for (const path of routes) {
    const { markup, meta } = await render(locale, path);
    const url = prefix + "/" + locale + "/" + (path ? path + "/" : "");
    const dir = out + url.slice(prefix.length);
    await mkdir(dir, { recursive: true });
    const html = `<!doctype html><html lang="${locale}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>${escape(meta.title)}</title><meta name="description" content="${escape(meta.description)}"><meta property="og:title" content="${escape(meta.title)}"><meta property="og:image" content="${origin + prefix}/cover.jpg">${origin ? '<link rel="canonical" href="' + origin + url + '">' : ""}${origin ? ["en", "uk"].map((lang) => `<link rel="alternate" hreflang="${lang}" href="${origin + prefix}/${lang}/${path ? path + "/" : ""}">`).join("") : ""}<meta property="og:description" content="${escape(meta.description)}"><meta property="og:type" content="website"><link rel="icon" href="${prefix}/icon.svg"><link rel="stylesheet" href="${prefix}/site.css"><script type="module" src="${prefix}/site.js"></script></head><body><div id="site">${markup}</div></body></html>`;
    await writeFile(dir + "index.html", html);
    if (locale === "en" && !path) await writeFile(out + "/index.html", html);
  }
}
await writeFile(
  out + "/404.html",
  '<html lang="en"><meta charset="utf-8"><title>Page unavailable · Forma Studio</title><link rel="stylesheet" href="' +
    prefix +
    '/site.css"><main><h1>Page unavailable</h1><a class="btn" href="' +
    prefix +
    '/en/">Return to Forma Studio</a></main></html>',
);
for (const name of ["manrope", "lora"]) {
  const dir = "node_modules/@fontsource-variable/" + name;
  await copyFile(dir + "/LICENSE", out + "/fonts/" + name + "-LICENSE.txt");
}
console.log("Rendered", 2 * routes.length, "pages under", prefix || "/");

if (origin) {
  const urls = ["en", "uk"].flatMap((lang) =>
    routes.map(
      (path) => origin + prefix + "/" + lang + "/" + (path ? path + "/" : ""),
    ),
  );
  await writeFile(
    out + "/sitemap.xml",
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">' +
      urls.map((url) => "<url><loc>" + url + "</loc></url>").join("") +
      "</urlset>",
  );
  await writeFile(
    out + "/robots.txt",
    "User-agent: *\nAllow: /\nSitemap: " + origin + prefix + "/sitemap.xml\n",
  );
}
