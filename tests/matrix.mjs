import { chromium, webkit } from "playwright";
import { server, prefix } from "../scripts/preview.mjs";
import assert from "node:assert/strict";
const host = server();
await new Promise((r) => host.listen(0, "127.0.0.1", r));
try {
  for (const browser of [chromium, webkit]) {
    const b = await browser.launch(
      browser === chromium
        ? { channel: process.env.BROWSER_CHANNEL || "msedge" }
        : {},
    );
    try {
      const p = await b.newPage({ reducedMotion: "reduce" });
      const errors = [];
      p.on("pageerror", (e) => errors.push(e.message));
      p.on("request", (r) => {
        if (r.method() !== "GET") errors.push(r.url());
      });
      for (const lang of ["en", "uk"])
        for (const path of ["", "projects/", "projects/apt-48/", "estimate/"]) {
          await p.goto(
            "http://127.0.0.1:" +
              host.address().port +
              prefix +
              "/" +
              lang +
              "/" +
              path,
          );
          await p.evaluate(() => document.fonts.ready);
          const check = async () => {
            for (const width of [
              320, 360, 375, 390, 412, 430, 768, 1024, 1280, 1440, 1920,
            ]) {
              await p.setViewportSize({ width, height: 850 });
              const overflow = await p.evaluate(
                () => document.documentElement.scrollWidth - innerWidth,
              );
              if (overflow > 1) errors.push([lang, path, width, overflow]);
            }
          };
          await check();
          if (path === "estimate/") {
            await p.check("[value=extended]");
            await p.check("[name=consent]");
            await p.click("[type=submit]");
            await p.click(".journey summary");
            await p.waitForSelector('.grade b:text("90 / 100")');
            await p.click(".path button:last-child");
            await check();
            if (browser === chromium && lang === "en") {
              await p.setViewportSize({ width: 1440, height: 1060 });
              await p
                .locator(".success")
                .screenshot({ path: "portfolio/routing.jpg", quality: 87 });
              await p.setViewportSize({ width: 390, height: 820 });
              await p
                .locator(".success")
                .screenshot({
                  path: "portfolio/routing-mobile.jpg",
                  quality: 87,
                });
            }
            await p.locator(".journey input").press("Space");
            await p.waitForSelector('.grade b:text("60 / 100")');
          }
        }
      console.log(browser.name(), errors);
      assert.deepEqual(errors, []);
    } finally {
      await b.close();
    }
  }
} finally {
  host.close();
}
