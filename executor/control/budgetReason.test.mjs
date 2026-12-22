import assert from "node:assert/strict";
import { test } from "node:test";
import { budgetReason } from "./budgetReason.mjs";

const calls = (...costs) => costs.map((costUsd) => ({ usage: costUsd === null ? null : { costUsd, tokens: null } }));

test("without a budget there is always room", () => assert.equal(budgetReason(null, calls(100)), null));

test("the limit of calls holds exactly at the limit, counting who has started", () => {
  const budget = { maxCalls: 2, maxCostUsd: null };
  assert.equal(budgetReason(budget, calls(null)), null);
  assert.match(budgetReason(budget, calls(null, null)), /2 calls/);
  assert.match(budgetReason(budget, calls(null), 1), /2 calls/);
});

test("the limit of cost adds only what was reported", () => {
  const budget = { maxCalls: null, maxCostUsd: 1 };
  assert.equal(budgetReason(budget, calls(0.99, null)), null);
  assert.match(budgetReason(budget, calls(0.5, 0.5)), /\$1\.00 of \$1\.00/);
});
