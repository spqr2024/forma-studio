import test from "node:test";
import assert from "node:assert/strict";
import { quote } from "../lib/quote.ts";
test("design boundaries", () => {
  for (const a of [19, 1001, 30.3])
    assert.equal(quote("interior", a, "basic"), null);
  for (const a of [20, 1000])
    assert.deepEqual(quote("architecture", a, "basic"), [
      a * 45,
      (a * 45 * 115) / 100,
    ]);
  assert.deepEqual(quote("interior", 80, "extended"), [3000, 3450]);
  assert.deepEqual(quote("consultation"), [90, 90]);
});
