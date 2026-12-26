import test from "node:test";
import assert from "node:assert/strict";
import { limiter, parseLead, byteLimit } from "../lib/limits.ts";
import { invalid } from "../lib/quote.ts";
test("per-client limit with expiry", () => {
  const allow = limiter(2, 100);
  assert.deepEqual(
    [
      allow("a", 1),
      allow("a", 2),
      allow("a", 3),
      allow("b", 3),
      allow("a", 101),
    ],
    [true, true, false, true, true],
  );
});
test("strict fields and fixed fee", () => {
  const data = {
    request_id: crypto.randomUUID(),
    name: "Demo",
    email: "a@example.com",
    service: "consultation",
    timeline: "flexible",
    consent: true,
    locale: "uk",
  };
  assert.deepEqual(invalid(data), []);
  for (const fields of [
    { email: "a" },
    { area_m2: 80 },
    { package: "extended" },
    { consent: false },
    { unknown: 1 },
    { comment: "x".repeat(1001) },
    { estimate_min_usd: 0 },
  ])
    assert.ok(invalid({ ...data, ...fields }).length);
});
test("JSON reader limits actual bytes", async () => {
  for (const [body, status] of [
    ["{}", 200],
    ["{", 422],
    ["я".repeat(byteLimit), 413],
  ]) {
    const req = new Request("http://localhost", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body,
    });
    assert.equal((await parseLead(req)).status, status);
  }
});
