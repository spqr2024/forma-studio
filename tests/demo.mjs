import { chromium } from "playwright";
import { DatabaseSync } from "node:sqlite";
import { mkdirSync } from "node:fs";
const browser = await chromium.launch({
  channel: process.env.BROWSER_CHANNEL || "msedge",
});
const base = "http://127.0.0.1:" + (process.env.PORT || 3000);
const viewport = { width: 1600, height: 900 };
mkdirSync("portfolio", { recursive: true });
const stage = await browser.newPage({
  viewport,
  recordVideo: { dir: "recordings", size: viewport },
});
stage.setDefaultTimeout(6000);
try {
  await stage.goto(base + "/en");
  await stage.setContent(`<!doctype html><html><head><style>
body{background:#edeae2;color:#24271e;margin:0;font:22px Arial;overflow:hidden}
small{position:absolute;top:54px;left:65px;letter-spacing:4px;color:#994222;font:bold 17px Arial;letter-spacing:4px}
h1{position:absolute;top:85px;left:62px;margin:0;font:64px Georgia;letter-spacing:-3px}
iframe{position:absolute;border:0;transform-origin:0 0;background:#faf9f5;box-shadow:0 30px 70px #25272035;pointer-events:auto}
#desktop{left:65px;top:206px;transform:scale(.75);border:2px solid #353831}
#mobile{left:1190px;top:63px;transform:scale(.9);border:9px solid #24251f;border-radius:30px}
footer{position:absolute;left:65px;top:844px;font:600 15px Arial;letter-spacing:2px}
</style></head><body><small>FORMA STUDIO　 /　 DESIGN & DEVELOPMENT</small><h1>From line to light</h1>
<iframe id="desktop" name="desktop" width="1440" height="810" src="${base}/en?room=1&cut=80#walk"></iframe>
<iframe id="mobile" name="mobile" width="390" height="844" src="${base}/en"></iframe>
<footer>KYIV　 /　 EN + UA　　　　RESPONSIVE PORTFOLIO　　　　01 — 06</footer></body></html>`);
  const desk = stage.frame("desktop"),
    p = stage.frame("mobile");
  const start = Date.now();
  const pause = async (s) =>
    stage.waitForTimeout(Math.max(1, start + s * 1000 - Date.now()));
  const title = async (text, n, detail) =>
    stage.evaluate(
      ([text, n, detail]) => {
        document.querySelector("h1").textContent = text;
        document.querySelector("footer").textContent =
          detail + "　　　　0" + n + " — 06";
      },
      [text, n, detail],
    );
  const goto = async (path, selector) => {
    await desk.goto(base + path);
    if (selector)
      await desk
        .locator(selector)
        .first()
        .evaluate((el) =>
          el.scrollIntoView({ behavior: "smooth", block: "center" }),
        );
  };
  const shot = (path) => stage.screenshot({ path, quality: 94 });
  await desk
    .locator(".walk")
    .evaluate((el) =>
      el.scrollIntoView({ block: "center", behavior: "instant" }),
    );
  await desk.locator(".reveal img").evaluate((img) => img.decode());
  await pause(0.65);
  for (const value of [
    86, 82, 78, 74, 70, 66, 62, 58, 54, 50, 46, 42, 38, 34, 30, 26, 22, 18, 14,
    10, 6, 2,
  ]) {
    await desk.locator(".reveal input").fill(String(value));
    await desk.waitForTimeout(57);
  }
  await pause(2.65);
  await desk.locator(".pin").nth(1).click();
  await desk.locator(".reveal input").fill("49");
  await pause(4.4);
  await title(
    "Find a space by type and size",
    2,
    "SIX CONCEPTS　 /　 SHAREABLE FILTERS",
  );
  await Promise.all([goto("/en/projects"), p.goto(base + "/en/projects")]);
  await pause(6);
  await p.selectOption("[name=type]", "0");
  await desk.selectOption("[name=type]", "0");
  await pause(8);
  await shot("portfolio/catalog.jpg");
  await pause(10);
  await Promise.all([
    goto("/en/projects/apt-48", ".gallery"),
    p.locator(".grid a").first().click(),
  ]);
  await pause(13);
  await title(
    "Keep the reference across languages",
    3,
    "PODIL　 /　 ENGLISH TO UKRAINIAN",
  );
  await p.locator(".thumbs button").nth(1).click();
  await p.waitForSelector('.zoom img[src="/30.webp"]');
  await p.click(".lang");
  await pause(15);
  await p
    .locator(".gallery")
    .evaluate((e) => e.scrollIntoView({ behavior: "smooth" }));
  await pause(17);
  await p.focus(".gallery");
  await p.press(".gallery", "ArrowRight");
  await goto("/en/studio", ".plans");
  await pause(20);
  await shot("portfolio/studio.jpg");
  await p
    .locator(".study")
    .evaluate((e) => e.scrollIntoView({ behavior: "smooth" }));
  await pause(22);
  await title(
    "Choose a room on the plan",
    3,
    "PODIL　 /　 LINE DRAWING TO INTERIOR",
  );
  await goto("/en/projects/apt-48", ".walk");
  await desk
    .locator(".walk")
    .evaluate((el) => el.scrollIntoView({ block: "center" }));
  for (const value of [92, 81, 70, 59, 48, 37, 26, 15, 4]) {
    await desk.locator(".reveal input").fill(String(value));
    await desk.waitForTimeout(100);
  }
  await desk.locator(".pin").nth(1).click();
  await desk.locator(".reveal input").fill("45");
  await pause(25);
  await title(
    "Estimate the design fee",
    4,
    "80 M²　 /　 INTERIOR DESIGN　 /　 EXTENDED PACKAGE",
  );
  await Promise.all([
    p.click(".floating"),
    goto("/en/estimate?project=apt-48", "form"),
  ]);
  await pause(27);
  for (const f of [desk, p]) await f.fill("[name=area]", "80");
  await pause(29);
  for (const f of [desk, p]) await f.check("[name=tier][value=extended]");
  await p
    .locator(".total")
    .evaluate((e) => e.scrollIntoView({ behavior: "smooth", block: "center" }));
  await pause(32);
  await shot("portfolio/estimate.jpg");
  await pause(34);
  await p.click(".lang");
  await pause(36);
  await title(
    "Send one brief, get one reference",
    5,
    "SERVER VALIDATION　 /　 DUPLICATE PROTECTION",
  );
  await p
    .locator("fieldset")
    .last()
    .evaluate((e) => e.scrollIntoView({ behavior: "smooth" }));
  await pause(38);
  await p.locator("[name=name]").pressSequentially("Alex Demo", { delay: 85 });
  await p
    .locator("[name=email]")
    .pressSequentially("alex@example.com", { delay: 90 });
  await p.check("[name=consent]");
  await pause(44);
  await p.click("form button[type=submit]");
  const id = (await p.innerText("section[role=status]")).match(/F-([0-9]+)/)[1];
  await pause(48);
  const db = new DatabaseSync(
    (process.env.DB_DIRECTORY || ".") + "/demo.sqlite",
    { readOnly: true },
  );
  const row = db
    .prepare("select event,state from leads where id=?")
    .get(Number(id));
  const data = JSON.parse(row.event);
  if (
    data.email !== "alex@example.com" ||
    data.estimate_min_usd !== 3000 ||
    data.project_id !== "apt-48" ||
    row.state !== "sent"
  )
    throw Error("Unexpected demo record");
  db.close();
  await title(
    "From enquiry to a saved record",
    6,
    "SQLITE　 /　 LOCAL RECEIVER　 /　 SYNTHETIC DATA",
  );
  await desk.setContent(
    `<body style="font:30px/1.7 Arial;background:#24271f;color:#faf9f5;padding:75px 100px"><small style="letter-spacing:5px;color:#edac8e">FORMA　 /　 LOCAL DATABASE PREVIEW</small><h1 style="font:86px Georgia">Brief F-${id}</h1><hr>Alex Demo　 /　 alex@example.com<br>Podil　 /　 Interior design　 /　 80 m²　 /　 Extended<h2 style="font:64px Georgia;color:#edac8e">$3000–3450</h2><hr>✓　Saved to SQLite　　　 ✓　Local receiver confirmed</body>`,
  );
  await pause(53);
  await shot("portfolio/receipt.jpg");
  await pause(55);
  await goto("/en");
  await title(
    "Forma Studio",
    6,
    "NEXT.JS　 /　 TYPESCRIPT　 /　 SQLITE　 /　 PLAYWRIGHT",
  );
  await pause(61);
} finally {
  await stage.close();
  await stage.video().saveAs("recordings/tour.webm");
  await browser.close();
}
