import { chromium } from "playwright";
import assert from "node:assert/strict";
const browser = await chromium.launch({
  channel: process.env.BROWSER_CHANNEL || "msedge",
});
try {
  for (const width of [320, 390, 1440]) {
    const p = await browser.newPage({ viewport: { width, height: 820 } });
    await p.goto(new URL("../portfolio/index.html", import.meta.url).href);
    const image = p.locator(width < 740 ? "article img" : "body>img");
    for (let n = 1; n <= 8; n++) {
      await image.evaluate((img) => img.decode());
      assert.ok(await image.isVisible());
      assert.equal(await p.innerText("output"), n + " / 8");
      assert.ok(
        await p.evaluate(
          () => document.documentElement.scrollWidth <= innerWidth,
        ),
      );
      await p.keyboard.press("ArrowRight");
    }
    await p.close();
    console.log(width, "eight offline slides passed");
  }
} finally {
  await browser.close();
}
