import { server, prefix } from "../scripts/preview.mjs";
import { routes } from "../lib/content.ts";
import { chromium } from "playwright";
import assert from "node:assert/strict";
const host = server();
await new Promise((done) => host.listen(0, "127.0.0.1", done));
const base = "http://127.0.0.1:" + host.address().port + prefix + "/";
let browser;
try {
  browser = await chromium.launch({
    channel: process.env.BROWSER_CHANNEL || "msedge",
  });
  const page = await browser.newPage({
    viewport: { width: 390, height: 844 },
    reducedMotion: "reduce",
  });
  page.setDefaultTimeout(8000);
  const errors = [];
  page.on("pageerror", (e) => errors.push(e.message));
  page.on("console", (msg) => {
    if (msg.type() === "error") errors.push(msg.text());
  });
  page.on("request", (req) => {
    if (req.method() !== "GET" || !req.url().startsWith(base))
      errors.push(req.url());
  });
  page.on("response", (r) => {
    if (r.status() >= 400) errors.push(r.url());
  });
  for (const lang of ["en", "uk"]) {
    for (const route of routes) {
      const path = lang + "/" + (route ? route + "/" : "");
      const response = await page.goto(base + path);
      assert.equal(response.status(), 200);
      assert.ok(await page.title());
      assert.equal(await page.getAttribute("html", "lang"), lang);
      assert.ok(
        await page.evaluate(
          () => document.documentElement.scrollWidth <= innerWidth,
        ),
        path,
      );
      for (const link of await page
        .locator("a")
        .evaluateAll((as) => as.map((a) => a.href)))
        assert.ok(link.startsWith(base), link);
    }
  }
  await page.goto(base);
  await page.locator(".actions a.btn").click();
  await page.locator(".pin").last().click();
  await page.locator(".ends button:last-child").click();
  await page.locator(".walk a.textlink").click();
  await page.waitForURL(/apt-48.*room=3&cut=0/);
  await page.locator(".lang").click();
  await page.waitForURL(/uk.*room=3&cut=0/);
  await page.waitForSelector('.walk h3:text("Спальня")');
  await page.locator(".thumbs button").last().click();
  await page.waitForSelector('.zoom img[src$="/43.webp"]');
  await page.locator(".floating").click();
  await page.waitForSelector(".reference");
  await page.fill("[name=area]", "80");
  await page.check("[value=extended]");
  await page.locator(".lang").click();
  await page.waitForSelector('output:text("$3000–3450")');
  assert.equal(await page.locator("[name=email]").isEditable(), false);
  await page.emulateMedia({ media: "print" });
  assert.equal(await page.locator("#brief").isVisible(), false);
  assert.equal(await page.locator(".printSummary").isVisible(), true);
  assert.match(await page.innerText(".total"), /3000/);
  await page.emulateMedia({ media: "screen" });
  await page.check("[name=consent]");
  await page.click("button[type=submit]");
  await page.waitForSelector(".success");
  assert.match(await page.innerText(".success"), /No data was sent/);
  await page.click(".journey summary");
  await page.waitForSelector('.grade b:text("90 / 100")');
  await page.click(".journey input");
  await page.waitForSelector('.grade b:text("60 / 100")');
  for (const button of await page.locator(".path button").all()) {
    await button.click();
    assert.equal(await button.getAttribute("aria-pressed"), "true");
  }
  await page.goto(base + "en/projects/");
  await page.selectOption("[name=type]", "0");
  await page.waitForFunction(
    () => document.querySelectorAll(".grid a").length === 2,
  );
  assert.deepEqual(errors, []);
  console.log(
    "PASS static demo: 24 localized routes, scoped links, filters, plan, gallery, bilingual estimate and zero form transmissions",
  );
} finally {
  await browser?.close();
  host.close();
}
