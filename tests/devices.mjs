import { chromium, webkit, devices } from "playwright";
import assert from "node:assert/strict";
import { works } from "../lib/content.ts";
const origin = "http://127.0.0.1:" + (process.env.PORT || 3000);
for (const [engine, device] of [
  [webkit, "iPhone 13"],
  [chromium, "Pixel 7"],
]) {
  const b = await engine.launch(
    engine === chromium
      ? { channel: process.env.BROWSER_CHANNEL || "msedge" }
      : {},
  );
  try {
    const p = await b.newPage({ ...devices[device], reducedMotion: "reduce" });
    p.setDefaultTimeout(8500);
    const errors = [];
    p.on("pageerror", (e) => errors.push(e.message));
    const go = async (path) => {
      await p.goto(origin + path);
      await p.waitForTimeout(400);
    };
    const fit = async () =>
      assert.ok(
        await p.evaluate(
          () => document.documentElement.scrollWidth <= innerWidth + 1,
        ),
        device + " " + p.url(),
      );
    await go("/en");
    await p.waitForFunction(() =>
      document
        .querySelector(".hero img")
        .currentSrc.includes("portrait-3.webp"),
    );
    await p.tap(".hero .arrows button:last-child");
    await p.waitForURL(/slide=2/);
    await p.tap(".lang");
    await p.waitForSelector('.hero .rail a:text("Podil")');
    await fit();
    await p.tap(".menu");
    await p.waitForSelector(".drawer[open]");
    await p.tap(".drawer button");
    for (const w of works) {
      await go("/en/projects/" + w.id);
      await fit();
      const text = await p.innerText(".study p");
      await p.tap(".switch button:first-child");
      assert.notEqual(text, await p.innerText(".study p"));
      await p.tap(".switch button:last-child");
      assert.equal(text, await p.innerText(".study p"));
      await p.tap(".sheetOpen");
      await p.tap('dialog[open] button[aria-label="Zoom in"]');
      assert.equal(await p.innerText("dialog[open] output"), "150%");
      await p.tap("dialog[open] .tools button:last-child");

      if (w.pics.length === 6) {
        await p.tap(".walkLink");
        for (let i = 0; i < 3; i++) {
          await p.locator(".pin").nth(i).tap();
          await p.waitForSelector(
            '.reveal img[src="/' + w.pics[i + 3] + '.webp"]',
          );
          await p.tap(".ends button:last-child");
          assert.equal(await p.inputValue(".reveal input"), "0");
          await p.tap(".ends button:first-child");
          assert.equal(await p.inputValue(".reveal input"), "100");
          await p.focus(".reveal input");
          await p.keyboard.press("ArrowLeft");
          assert.equal(await p.inputValue(".reveal input"), "99");
          await p.tap(".ends button:nth-child(2)");
          await p.locator(".reveal input").tap({ position: { x: 65, y: 46 } });
          assert.ok(Number(await p.inputValue(".reveal input")) < 40);
        }
        await fit();
      }
      await p.tap(".thumbs button:last-child");
      await p.waitForURL(new RegExp("photo=" + w.pics.length));
      await p.tap(".lang");
      await p.waitForURL(new RegExp("/uk/projects/.*photo=" + w.pics.length));
      await p.waitForSelector(".thumbs button:last-child[aria-pressed=true]");
      await fit();
    }
    await go("/uk/studio");
    for (const sheet of await p.locator(".sheets .sheetOpen").all()) {
      await sheet.tap();
      await p.tap("dialog[open] .tools button:nth-of-type(2)");
      await p.tap("dialog[open] .tools button:last-child");
    }
    await go("/en/estimate?service=architecture");

    assert.match(await p.innerText(".tiers"), /elevations/);
    assert.ok((await p.locator(".precision input").boundingBox()).width > 150);
    await p.fill("[name=area]", "95");
    await p.locator(".precision input").tap({ position: { x: 65, y: 22 } });
    await p.waitForFunction(
      () => document.querySelector("[name=area]").value !== "95",
    );
    const area = await p.inputValue("[name=area]");
    const fee = await p.innerText("output");
    assert.equal(await p.innerText(".feeBar b"), fee);
    await p.tap(".lang");
    await p.waitForFunction(
      (v) => document.querySelector("[name=area]").value === v,
      area,
    );
    assert.equal(await p.innerText("output"), fee);
    await p.tap(".precision button:nth-of-type(2)");
    await p.reload();
    await p.waitForFunction(
      (v) => document.querySelector("[name=area]").value === v,
      String(Number(area) + 1),
    );
    await p.focus(".precision input");
    await p.keyboard.press("End");
    await p.reload();
    await p.waitForFunction(
      () => document.querySelector("[name=area]").value === "1000",
    );
    await p.tap(".lang");
    await p.waitForSelector(".tiers");
    await p.tap("[name=service][value=consultation]");
    await p.waitForURL(/service=consultation/);
    await p.reload();
    assert.equal(await p.innerText("output"), "$90");
    await p.tap("[name=service][value=interior]");
    await p.fill("[name=area]", "80");
    await p.tap("[name=tier][value=extended]");
    await p.fill("[name=name]", "Alex Demo");
    await p.tap(".lang");
    await p.waitForSelector('output:text("$3000–3450")');
    assert.equal(await p.inputValue("[name=name]"), "Alex Demo");
    await p.setViewportSize({ width: 844, height: 390 });
    for (const path of [
      "/uk",
      "/en/projects",
      "/uk/studio",
      "/uk/estimate",
      "/en/projects/house-145",
      "/en/services",
    ]) {
      await go(path);
      await fit();
    }
    await go("/en/services");
    assert.match(await p.innerText(".compare"), /37\.50/);
    assert.deepEqual(errors, []);
    console.log(
      "PASS",
      device,
      engine.name(),
      b.version(),
      "touch, all studies, drawings, language, portrait and landscape",
    );
  } finally {
    await b.close();
  }
}
