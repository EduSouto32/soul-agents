import assert from "node:assert/strict";
import { test } from "node:test";
import { formatBudget, formatCost, formatDuration, formatTokens, plural } from "./formatSpend.mjs";
import { summarizeCalls } from "./summarizeCalls.mjs";

test("durations change unit at the exact limits", () => {
  assert.deepEqual([0, 59_000, 60_000, 3_599_000, 3_600_000].map(formatDuration), ["0s", "59s", "1m 0s", "59m 59s", "1h 0m"]);
});

test("not reported is a dash, and an incomplete sum carries a plus", () => {
  assert.equal(formatCost({ costUsd: null, callsWithoutCost: 2 }), "-");
  assert.equal(formatCost({ costUsd: 0, callsWithoutCost: 0 }), "$0.00");
  assert.equal(formatCost({ costUsd: 1.5, callsWithoutCost: 1 }), "$1.50+");
  assert.equal(formatTokens({ tokens: null, callsWithoutTokens: 1 }), "-");
  assert.equal(formatTokens({ tokens: { input: 1000, cacheRead: 500, cacheWrite: 0, output: 0 }, callsWithoutTokens: 0 }), "1,500");
});

test("shows only the limits that exist", () => {
  const total = summarizeCalls([]);
  assert.equal(formatBudget(null, total), "none");
  assert.equal(formatBudget({ maxCalls: 1, maxCostUsd: null }, total), "0 of 1 call");
  assert.equal(formatBudget({ maxCalls: 4, maxCostUsd: 2 }, total), "0 of 4 calls, $0.00 of $2.00 reported");
});

test("plural only from what is not one", () => assert.deepEqual([0, 1, 2].map((n) => plural(n, "call")), ["0 calls", "1 call", "2 calls"]));
