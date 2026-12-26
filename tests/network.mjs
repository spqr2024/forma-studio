import { chromium, devices } from "playwright";
import assert from "node:assert/strict";
const browser = await chromium.launch({
  channel: process.env.BROWSER_CHANNEL || "msedge",
});
try {
  const p = await browser.newPage({ ...devices["Pixel 7"] });
  const session = await p.context().newCDPSession(p);
  await session.send("Network.enable");
  await session.send("Network.emulateNetworkConditions", {
    offline: false,
    latency: 200,
    downloadThroughput: 160000,
    uploadThroughput: 64000,
  });
  await p.goto(
    "http://127.0.0.1:" +
      (process.env.PORT || 3000) +
      "/en/estimate?service=architecture",
    { waitUntil: "networkidle", timeout: 60000 },
  );
  await p.check("[name=service][value=consultation]");
  await p.waitForURL(/service=consultation/);
  await p.reload({ waitUntil: "networkidle" });
  assert.equal(await p.innerText("output"), "$90");
  await p.fill("[name=name]", "Alex Demo");
  await p.fill("[name=email]", "alex@example.com");
  await p.check("[name=consent]");
  await p.route(
    "**/api/leads",
    (r) => r.fulfill({ status: 422, json: { errors: ["body"] } }),
    { times: 1 },
  );
  await p.tap("form button[type=submit]");
  await p.waitForSelector("form [role=alert]");
  await p.route("**/api/leads", (r) => r.abort("internetdisconnected"), {
    times: 1,
  });
  await p.tap("form button[type=submit]");
  await p.waitForSelector("form [role=alert]");
  assert.equal(await p.inputValue("[name=name]"), "Alex Demo");
  assert.equal(await p.inputValue("[name=email]"), "alex@example.com");
  await p.tap("form button[type=submit]");
  await p.waitForSelector("section[role=status]");
  console.log(
    "PASS slow mobile: 200 ms latency, 160 kB/s down, forced failed submission and successful retry",
  );
} finally {
  await browser.close();
}
