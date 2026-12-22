import assert from "node:assert/strict";
import { test } from "node:test";
import { budgetOfPolicy } from "./budgetOfPolicy.mjs";

test("each limit of the command wins over the saved one, and none at all is no budget", () => {
  const policy = { maxCalls: 5, maxCostUsd: 2, maxParallel: null };
  assert.deepEqual(budgetOfPolicy(null, policy), { maxCalls: 5, maxCostUsd: 2 });
  assert.deepEqual(budgetOfPolicy({ maxCalls: 9, maxCostUsd: null }, policy), { maxCalls: 9, maxCostUsd: 2 });
  assert.equal(budgetOfPolicy(null, { maxCalls: null, maxCostUsd: null, maxParallel: 3 }), null);
});
