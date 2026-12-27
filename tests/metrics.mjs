import { chromium } from "playwright";
import lighthouse from "lighthouse";
import fs from "node:fs";
const report = {};
for (const path of [
  "/en",
  "/uk",
  "/en/projects",
  "/uk/projects",
  "/en/projects/apt-48",
  "/uk/projects/apt-48",
  "/en/estimate",
  "/uk/estimate",
]) {
  const results = [];
  for (let i = 0; i < (path.length === 3 ? 3 : 1); i++) {
    const port = 9321 + i;
    const b = await chromium.launch({
      channel: process.env.BROWSER_CHANNEL || "msedge",
      args: ["--remote-debugging-port=" + port],
    });
    try {
      const { lhr: r } = await lighthouse(
        "http://127.0.0.1:" + (process.env.PORT || 3000) + path,
        {
          port,
          onlyCategories: ["performance", "accessibility", "seo"],
          logLevel: "error",
        },
      );
      const scores = Object.values(r.categories).map((c) =>
        Math.round(c.score * 100),
      );
      results.push({
        date: r.fetchTime,
        version: r.lighthouseVersion,
        agent: r.environment.hostUserAgent,
        throttle: r.configSettings.throttling,
        scores,
        issues: Object.values(r.audits)
          .filter((a) => a.score != null && a.score < 0.9)
          .map((a) => [a.id, a.displayValue]),
      });
      console.log(scores, results.at(-1).issues);
    } finally {
      await b.close();
    }
  }
  const median = [0, 1, 2].map(
    (i) =>
      results.map((r) => r.scores[i]).sort((a, b) => a - b)[
        Math.floor(results.length / 2)
      ],
  );
  report[path] = { median, results };
  fs.writeFileSync("docs/after.json", JSON.stringify(report, null, 2));
}
