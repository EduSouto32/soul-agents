import assert from "node:assert/strict";
import { test } from "node:test";
import { budgetFromOptions } from "./budgetOptions.mjs";

test("no option is no budget", () => assert.equal(budgetFromOptions({}), null));
test("reads the limit given and leaves the other open", () => assert.deepEqual(budgetFromOptions({ "max-calls": "3" }), { maxCalls: 3, maxCostUsd: null }));
test("text that is not a number becomes NaN, which the validation refuses", () => {
  assert.ok(Number.isNaN(budgetFromOptions({ "max-calls": "x" }).maxCalls));
  assert.ok(Number.isNaN(budgetFromOptions({ "max-cost-usd": " " }).maxCostUsd));
});
