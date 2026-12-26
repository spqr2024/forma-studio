import { chromium } from "playwright";
import assert from "node:assert/strict";
import { routes } from "../lib/content.ts";

const base = "http://127.0.0.1:" + (process.env.PORT || 3000);
const browser = await chromium.launch({
  channel: process.env.BROWSER_CHANNEL || "msedge",
});
try {
  const p = await browser.newPage({ viewport: { width: 1440, height: 810 } });
  p.setDefaultTimeout(7000);
  const errors = [];
  p.on("pageerror", (e) => errors.push(e.message));
  const goto = async (path) => {
    const res = await p.goto(base + path);
    return res.status();
  };
  assert.equal(await goto("/en"), 200);

  const titles = new Set(),
    desc = new Set();
  for (const l of ["en", "uk"]) {
    for (const r of routes) {
      const path = "/" + l + (r ? "/" + r : "");
      assert.equal(await goto(path), 200, path);
      assert.equal(await p.getAttribute("html", "lang"), l);
      titles.add(await p.title());
      desc.add(await p.getAttribute("meta[name=description]", "content"));
      assert.ok(
        (await p.getAttribute("link[rel=canonical]", "href")).endsWith(path),
      );
      assert.equal(await p.locator("link[hreflang]").count(), 2);
      assert.ok(await p.getAttribute('meta[property="og:image"]', "content"));
      assert.equal(await p.locator("img:not([alt])").count(), 0);
      for (const width of [1440, 768, 360]) {
        await p.setViewportSize({ width, height: 800 });
        assert.ok(
          await p.evaluate(
            () => document.documentElement.scrollWidth <= innerWidth,
          ),
          path + width,
        );
      }
    }
    assert.equal(await goto("/" + l + "/missing"), 404);
  }
  assert.equal(titles.size, 24);
  assert.equal(desc.size, 24);
  for (const path of ["/robots.txt", "/sitemap.xml"])
    assert.equal(await goto(path), 200);
  await goto("/en");
  await p.focus(".menu");
  await p.keyboard.press("Enter");
  await p.waitForSelector(".drawer[open]");
  await p.keyboard.press("Escape");
  await p.click(".hero .arrows button:last-child");
  await p.waitForSelector('.hero .rail a:text("Podil")');
  await p.click(".lang");
  await p.waitForSelector('.hero .rail a:text("Podil")');
  assert.match(p.url(), /uk\?slide=2/);
  await p.reload();
  await p.waitForSelector('.hero .rail a:text("Podil")');
  await goto("/en/estimate?service=architecture");
  await p.check("[name=service][value=consultation]");
  await p.waitForURL(/service=consultation/);
  await p.reload();
  await p.waitForFunction(() => document.querySelector("output")?.innerText === "$90");
  await p.click(".lang");
  await p.waitForFunction(() => document.querySelector("output")?.innerText === "$90");
  await goto("/en/estimate?service=interior");
  await p.fill("[name=area]", "90");
  await goto("/en/services");
  await p.click('a[href*="service=consultation"]');
  await p.waitForFunction(() => document.querySelector("output")?.innerText === "$90");
  assert.equal(await p.locator("[name=area]").count(), 0);
  await p.check("[name=service][value=architecture]");
  await p.click(".lang");
  await p.waitForSelector("[name=service][value=architecture]:checked");
  await p.waitForFunction(
    () => document.querySelector("[name=area]").value === "90",
  );
  await goto("/en/projects");
  await p.selectOption("[name=type]", "0");
  await p.waitForURL(/type=0/);
  await p.selectOption("[name=size]", "s");
  await p.waitForURL(/size=s/);
  await p.waitForFunction(
    () => document.querySelectorAll(".grid a").length === 1,
  );
  await p.click(".lang");
  assert.match(p.url(), /uk\/projects.*type=0.*size=s/);
  await p.click(".filters button");
  await p.waitForFunction(
    () => document.querySelectorAll(".grid a").length === 6,
  );
  await goto("/en/projects?type=2&size=l");
  await p.waitForFunction(() => document.querySelectorAll(".grid a").length === 0);
  assert.equal(await p.locator(".grid a").count(), 0);
  await goto("/en/projects?type=0&size=s");
  await p.waitForSelector('.grid a[href*="apt-48"][href*="size=s"]');
  await p.click(".grid a");
  assert.match(p.url(), /apt-48.*size=s/);
  await p.click(".lang");
  assert.ok(
    await p
      .locator('a[href*="estimate"]')
      .evaluateAll(
        (els) =>
          els.length === 5 &&
          els.every((a) => a.href.endsWith("?project=apt-48")),
      ),
  );
  await p.locator(".gallery > .rail .arrows button:last-child").click();
  await p.locator(".gallery > .rail .arrows button:first-child").click();
  await p.click(".zoom");
  await p.waitForSelector(".viewer[open]");
  await p.keyboard.press("Escape");
  await p.locator(".zoom").evaluate((el) => {
    for (const [type, x] of [
      ["touchstart", 230],
      ["touchend", 50],
    ]) {
      const touch = new Touch({
        identifier: 1,
        target: el,
        clientX: x,
        clientY: 44,
      });
      el.dispatchEvent(
        new TouchEvent(type, {
          bubbles: true,
          touches: [touch],
          changedTouches: [touch],
        }),
      );
    }
  });
  await p.waitForSelector('.zoom img[src="/30.webp"]');
  await p.locator(".thumbs button").first().click();
  await p.focus(".gallery");
  await p.keyboard.press("ArrowRight");
  await p.waitForSelector('.zoom img[src="/30.webp"]');
  await p.click(".lang");
  await p.waitForSelector('.zoom img[src="/30.webp"]');
  assert.match(p.url(), /photo=2/);
  await p.reload();
  await p.waitForSelector('.zoom img[src="/30.webp"]');
  await p.click(".lang");
  await p.waitForSelector('.zoom img[src="/30.webp"]');
  await p.click("main .floating");
  assert.match(p.url(), /project=apt-48/);
  await p.fill("[name=area]", "80");
  await p.check("[name=tier][value=extended]");
  await p.click(".lang");
  await p.waitForSelector('output:text("$3000–3450")');
  await p.click("form button[type=submit]");
  await p.waitForSelector("strong");
  await p.fill("[name=name]", "Alex Demo");
  await p.fill("[name=email]", "alex@example.com");
  await p.check("[name=consent]");
  const calls = [];
  p.on("request", (req) => {
    if (req.url().endsWith("/api/leads")) calls.push(req.postDataJSON());
  });
  await p.locator("form button[type=submit]").evaluate((el) => {
    el.click();
    el.click();
  });
  await p.waitForSelector("section[role=status]");
  assert.equal(calls.length, 1);
  const data = calls[0];
  assert.equal(data.project_id, "apt-48");
  const post = (body) => p.request.post(base + "/api/leads", { data: body });
  const repeat = await post(data);
  assert.equal(repeat.status(), 200);
  assert.ok(
    (await p.innerText("section[role=status]")).includes(
      (await repeat.json()).lead_id,
    ),
  );
  assert.equal((await post({ ...data, area_m2: 82 })).status(), 409);
  assert.equal((await post({ ...data, area_m2: 19 })).status(), 422);
  const fresh = { ...data, request_id: crypto.randomUUID() };
  assert.deepEqual(
    (await Promise.all([post(fresh), post(fresh)]))
      .map((r) => r.status())
      .sort(),
    [200, 201],
  );
  assert.equal((await post({ ...fresh, extra: true })).status(), 422);
  assert.equal(
    (await post({ ...fresh, comment: "a".repeat(17000) })).status(),
    413,
  );
  assert.equal(
    (
      await post({
        ...fresh,
        area_m2: null,
        package: null,
        service: "consultation",
        request_id: crypto.randomUUID(),
      })
    ).status(),
    201,
  );
  assert.deepEqual(errors, []);
  console.log(
    "Passed: 24 routes, SEO, 3 widths, gallery, brief, duplicate, conflict and invalid request",
  );
} finally {
  await browser.close();
}
