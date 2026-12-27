import { chromium } from "playwright";
import { server, prefix } from "./preview.mjs";
const s = server();
await new Promise((r) => s.listen(0, "127.0.0.1", r));
const size = { width: 1440, height: 900 };
let b;
try {
  b = await chromium.launch({
    channel: process.env.BROWSER_CHANNEL || "msedge",
  });
  const p = await b.newPage({
    viewport: size,
    recordVideo: { dir: "recordings", size },
  });
  const pause = (ms) => p.waitForTimeout(ms);
  async function click(selector, ms = 3300) {
    const a = p.locator(selector);
    await a.scrollIntoViewIfNeeded();
    await pause(400);
    await a.click();
    await pause(ms);
  }
  await p.goto("http://127.0.0.1:" + s.address().port + prefix + "/en/");
  await pause(3600);
  await click(".actions a.btn");
  await click(".pin:last-of-type");
  await click(".ends button:last-child");
  await click(".ends button:nth-child(2)");
  await click(".walk a.textlink");
  await click(".lang");
  await click(".lang");
  await click(".story a.btn");
  await p.fill("[name=area]", "80");
  await click("[value=extended]");
  await click("[name=consent]", 1800);
  await click("[type=submit]");
  await click(".journey summary");
  await p
    .locator(".journey")
    .evaluate((el) => el.scrollIntoView({ block: "center" }));
  for (let i = 2; i <= 5; i++) await click(".path button:nth-child(" + i + ")");
  await click(".journey input");
  await click(".journey input");
  const v = p.video();
  await p.close();
  await v.saveAs("portfolio/journey.webm");
} finally {
  await b?.close();
  s.close();
}
