import { chromium, webkit, devices } from "playwright";
import assert from "node:assert/strict";
const base = "http://127.0.0.1:" + (process.env.PORT || 3000);
for (const engine of [chromium, webkit]) {
  const b = await engine.launch(
    engine === chromium
      ? { channel: process.env.BROWSER_CHANNEL || "msedge" }
      : {},
  );
  try {
    const p = await b.newPage({
      ...devices["iPhone 13"],
      reducedMotion: "reduce",
    });
    p.setDefaultTimeout(9000);
    const errors = [];
    p.on("pageerror", (e) => errors.push(e.message));
    const go = async (path) => {
      await p.goto(base + path);
      await p.waitForTimeout(350);
    };
    await go("/en");
    await p.tap(".actions a.btn");
    await p.locator(".pin").last().tap();
    await p.tap(".ends button:last-child");
    await p.waitForURL(/room=3&cut=0#walk/);
    await p.tap(".walk a.textlink");
    await p.waitForURL(/apt-48.*room=3&cut=0#walk/);
    assert.equal(await p.innerText(".walk h3"), "Bedroom");
    await p.tap(".lang");
    await p.waitForURL(/uk.*room=3&cut=0#walk/);
    await p.reload();
    assert.equal(await p.innerText(".walk h3"), "Спальня");
    assert.equal(await p.inputValue(".reveal input"), "0");
    await go("/en/projects/cafe-76?photo=4&room=2&cut=73#walk");
    await p.tap(".lang");
    await p.waitForURL(/uk.*cafe-76.*cut=73#walk/);
    assert.equal(await p.inputValue(".reveal input"), "73");
    assert.equal(await p.innerText(".walk h3"), "Видача");
    assert.match(p.url(), /photo=4/);
    await go("/en?room=99&cut=-1");
    assert.equal(await p.inputValue(".reveal input"), "44");
    assert.equal(await p.innerText(".walk h3"), "Entry");
    for (const [width, height] of [
      [360, 780],
      [390, 844],
      [412, 915],
      [375, 667],
    ]) {
      await p.setViewportSize({ width, height });
      for (const path of [
        "/en/estimate?service=architecture",
        "/uk/estimate?service=interior",
      ]) {
        await go(path);
        if (path.startsWith("/uk")) {
          assert.match(
            await p.innerText(".tiers"),
            /деталізація вбудованих меблів/,
          );
          assert.match(
            await p.innerText(".total"),
            /Вартість виготовлення меблів/,
          );
        }
        await p.tap(".feeBar a");
        await p.waitForURL(/#brief/);
        await p.waitForTimeout(180);
        const submit = p.locator("button[type=submit]");
        const bar = await p.locator(".feeBar").boundingBox(),
          cta = await submit.boundingBox();
        assert.ok(
          bar.y + bar.height <= cta.y,
          JSON.stringify({ width, height, bar, cta }),
        );
        await submit.scrollIntoViewIfNeeded();
        await submit.tap({ trial: true });
      }
    }
    assert.deepEqual(errors, []);
    console.log(
      engine.name(),
      "passed room and split continuity, pricing copy, 8 unobstructed brief layouts",
    );
  } finally {
    await b.close();
  }
}
