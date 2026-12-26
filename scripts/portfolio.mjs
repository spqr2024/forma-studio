import { chromium } from "playwright";
import fs from "node:fs";
const origin = "http://127.0.0.1:" + (process.env.PORT || 3000);
const b = await chromium.launch({
  channel: process.env.BROWSER_CHANNEL || "msedge",
});
const page = await b.newPage({
  viewport: { width: 1600, height: 900 },
  reducedMotion: "reduce",
});
const preview = await b.newPage({
  viewport: { width: 390, height: 844 },
  deviceScaleFactor: 2,
  reducedMotion: "reduce",
});
try {
  await page.goto(origin + "/en");
  const style = await page
    .locator("link[rel=stylesheet]")
    .evaluateAll((items) => items.map((el) => el.outerHTML).join(""));
  async function snap(path, width = 390, height = 844, selector) {
    await preview.setViewportSize({ width, height });
    await preview.goto(origin + path);
    await preview.evaluate(() => document.fonts.ready);
    if (path.includes("#scope-preview")) {
      await preview.locator("[value=extended]").check();
      await preview
        .locator(".tiers")
        .evaluate((el) =>
          el.scrollIntoView({ behavior: "instant", block: "center" }),
        );
    }
    await preview.waitForTimeout(350);
    if (selector) {
      const region = preview.locator(selector).first();
      await region.evaluate((el) =>
        el.scrollIntoView({ behavior: "instant", block: "center" }),
      );
      await region.evaluate((el) =>
        Promise.all([...el.querySelectorAll("img")].map((img) => img.decode())),
      );
      return (
        "data:image/jpeg;base64," +
        (await region.screenshot({ type: "jpeg", quality: 95 })).toString(
          "base64",
        )
      );
    }
    return (
      "data:image/jpeg;base64," +
      (await preview.screenshot({ quality: 94, type: "jpeg" })).toString(
        "base64",
      )
    );
  }
  const img = (i) => origin + "/" + i + ".webp";
  const heading = (index, title) =>
    '<div class="tag"><strong>Forma Studio</strong><span>0' +
    index +
    "　/　08</span><span>" +
    title +
    "</span></div>";
  async function art(file, content) {
    await page.setContent(
      "<!doctype html><html><head>" +
        style +
        "<style>" +
        css +
        "</style></head><body>" +
        content +
        "</body></html>",
    );
    await page.evaluate(async () => {
      await document.fonts.ready;
      await Promise.all([...document.images].map((i) => i.decode()));
    });
    await page.screenshot({ path: file, quality: 96 });
  }
  const css = `
body{width:1600px;height:900px;padding:66px 80px;position:relative;background:#f4f1e9;overflow:hidden;font:500 24px/1.55 var(--sans);color:#282920}
body *{box-sizing:border-box}
.tag,.label,.foot{font:750 16px var(--sans);text-transform:uppercase;letter-spacing:.16em;display:flex;align-items:center;gap:40px}
.tag{border-bottom:1px solid #989584;padding-bottom:25px;margin-bottom:58px}
.tag strong{margin-right:auto;color:#993e24}
.foot{position:absolute;left:80px;bottom:56px}
h1,h2,h3{font:400 90px/1.06 var(--serif);letter-spacing:-.055em;max-width:100%;margin:0}
h2{font-size:66px}h3{font-size:44px}p{font-size:24px;max-width:490px;line-height:1.55}
.phone{width:314px;border:9px solid #262620;border-radius:36px;box-shadow:0 30px 50px #36291435;position:absolute;top:155px}
.side{position:absolute;top:0;left:745px;width:855px;height:900px}
.word{font:800 45px var(--sans);letter-spacing:-3px;display:flex;align-items:center;gap:12px}
.word svg{width:46px;height:46px;fill:#993e24}
.band{position:absolute;left:80px;right:80px;bottom:62px;display:flex;gap:20px}
.band div{flex:1;padding-top:26px;border-top:1px solid #aaa799}
.band p{font-size:21px}
.num{font:400 145px/1 var(--serif);letter-spacing:-.08em;color:#963f25;display:block;margin-bottom:20px}
`;
  const mark =
    '<div class="word"><svg viewBox="0 0 34 34"><path d="M2 33V9L32 1V8L9 14V33ZM13 17L30 12V19L13 24Z"/></svg>forma</div>';
  await art(
    "cover.jpg",
    mark +
      '<img class="side" src="' +
      img(3) +
      '"><div style="position:absolute;top:270px;width:646px"><div class="label" style="margin-bottom:26px;color:#993e24">01 / 08　　 Architecture website</div><h1 style="font-size:106px">Forma Studio</h1><p style="font-size:32px;max-width:590px">From a first look to a priced brief, in English and Ukrainian.</p></div><div class="foot">Next.js　 ·　 TypeScript　 ·　 SQLite</div><img class="phone" style="left:850px;top:115px" src="' +
      (await snap("/en")) +
      '">',
  );
  await art(
    "portfolio/brief.jpg",
    heading(2, "The design brief") +
      '<div style="width:700px;margin-top:112px"><h1>What would a home like this cost?</h1><p style="max-width:620px;font-size:28px">A visitor starts with a favourite room. The studio needs a reference, an area, a budget and a timeline. One guided enquiry connects the two.</p></div><img style="position:absolute;top:165px;right:80px;width:650px;height:640px;object-fit:cover" src="' +
      img(30) +
      '"><div class="foot">Concept project　 /　 Interface design & full-stack development</div>',
  );
  const interior = await snap("/en?room=1&cut=45#walk", 1440, 910, ".reveal");
  fs.writeFileSync(
    "portfolio/walk.jpg",
    Buffer.from(interior.split(",")[1], "base64"),
  );
  await art(
    "portfolio/interactive.jpg",
    heading(3, "Interactive floor plan") +
      '<h2 style="font-size:76px">From line to light</h2><img style="width:1030px;height:auto;margin-top:48px" src="' +
      interior +
      '"><div style="position:absolute;right:80px;top:326px;width:350px"><h3>Inside Podil</h3><p>Select a room on the plan. Drag the divider to see how the steel frame admits light into the entrance.</p><p>The link remembers the room and the split, even across languages.</p></div><div class="foot">01　 /　 Entry　　　　 02　 /　 Kitchen　　　　 03　 /　 Bedroom</div>',
  );
  await art(
    "portfolio/projects.jpg",
    heading(4, "Project catalogue") +
      '<h2>Six spaces, six design decisions</h2><div style="display:flex;gap:26px;margin-top:48px">' +
      [
        [30, "Podil", "Borrowing daylight"],
        [42, "Rill", "Keeping pickup clear"],
        [36, "Orchard", "Building around a tree"],
      ]
        .map(
          ([id, title, desc]) =>
            '<div style="flex:1"><img style="width:100%;height:355px;object-fit:cover" src="' +
            img(id) +
            '"><h3 style="margin-top:24px">' +
            title +
            '</h3><p style="margin-top:8px">' +
            desc +
            "</p></div>",
        )
        .join("") +
      "</div>",
  );
  await art(
    "portfolio/fees.jpg",
    heading(5, "Interactive estimate") +
      '<div style="width:700px;margin-top:100px"><h1>A fee before<br>the first call</h1><p style="max-width:630px;font-size:28px">80 m² of interior design at $30 per m². The extended package adds 25%. The upper estimate allows 15% for complexity.</p><h2 style="color:#993e24;margin-top:46px">$3,000–3,450</h2></div><img class="phone" style="left:950px;top:147px;width:322px" src="' +
      (await snap("/en/estimate?service=interior#scope-preview", 390, 844)) +
      '">',
  );
  await art(
    "portfolio/responsive.jpg",
    heading(6, "Responsive design · English and Ukrainian") +
      '<img style="position:absolute;top:174px;left:100px;width:1120px;border:19px solid #20211f;border-radius:24px;box-shadow:0 40px 60px #29221833" src="' +
      (await snap("/en", 1440, 810)) +
      '"><div style="width:1240px;height:23px;background:#9e9e96;position:absolute;left:40px;top:817px;border-radius:3px 3px 26px 26px"></div><img class="phone" style="left:1190px;top:205px;width:290px" src="' +
      (await snap("/uk/projects/house-145")) +
      '">',
  );
  await art(
    "portfolio/identity.jpg",
    heading(2, "Visual language") +
      '<div style="width:690px"><h1>Light, texture<br>and proportion</h1><p>Lora for the editorial voice. Manrope for navigation, details and estimates.</p><div style="display:flex;gap:14px;margin-top:65px">' +
      ["#FAF9F5", "#D4D2C8", "#993E24", "#252720"]
        .map(
          (c) =>
            '<div><div style="width:144px;height:135px;background:' +
            c +
            ';border:1px solid #25272022;margin-bottom:12px"></div><small style="font-size:15px">' +
            c +
            "</small></div>",
        )
        .join("") +
      '</div></div><img style="position:absolute;width:695px;height:667px;right:80px;top:166px" src="' +
      img(31) +
      '">',
  );
  await art(
    "portfolio/languages.jpg",
    heading(6, "Bilingual experience") +
      '<div style="margin-top:176px;width:600px"><h1>One project.<br>Two languages.</h1><p>The selected image, project reference and estimate stay with the visitor when they switch languages.</p></div><img class="phone" style="left:820px" src="' +
      (await snap("/en/projects/apt-48?photo=2")) +
      '"><img class="phone" style="left:1180px" src="' +
      (await snap("/uk/projects/apt-48?photo=2")) +
      '"><div class="foot">Podil　 /　 48 m²　 /　 Image 02</div>',
  );
  await art(
    "portfolio/intake.jpg",
    heading(7, "Lead capture") +
      '<h1>What happens after a click?</h1><div style="margin-top:35px;background:#252720;padding:37px 45px;color:#fbfaf6;display:flex;justify-content:space-between;align-items:center"><h3>80 m² × $30 × 1.25</h3><span style="color:#f6aa86">Extended interior package　 →</span><h3>$3000–3450</h3></div><div class="band">' +
      [
        [
          "Choose",
          "The brief includes the selected project, timeline and service.",
        ],
        [
          "Validate",
          "The server checks every field and recomputes the estimate.",
        ],
        ["Save", "A unique key prevents a second save after a double click."],
        [
          "Deliver",
          "The local receiver runs separately. Failed sends enter a retry queue.",
        ],
      ]
        .map(
          ([a, d], i) =>
            '<div><div class="label" style="color:#993e24;margin-bottom:24px">0' +
            (i + 1) +
            (i < 3 ? "　　　 →" : "") +
            "</div><h3>" +
            a +
            "</h3><p>" +
            d +
            "</p></div>",
        )
        .join("") +
      "</div>",
  );
  const { median } = JSON.parse(fs.readFileSync("mobile.json", "utf8"));
  await art(
    "portfolio/results.jpg",
    heading(8, "Verification") +
      '<h1>Tested from the first page<br>to the saved brief.</h1><p style="max-width:1250px">24 localized pages · Three viewport widths · Desktop and mobile browser profiles</p><div class="band" style="bottom:145px">' +
      ["Performance", "Accessibility", "SEO"]
        .map(
          (a, i) =>
            '<div><span class="num">' +
            median[i] +
            '</span><div class="label">' +
            a +
            "</div></div>",
        )
        .join("") +
      '</div><div class="foot">Lighthouse　 /　 Mobile simulation　 /　 Local English home page　 /　 Median of three runs</div>',
  );
} finally {
  await b.close();
}
