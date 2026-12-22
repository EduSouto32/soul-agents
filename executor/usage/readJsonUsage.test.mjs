import assert from "node:assert/strict";
import { test } from "node:test";
import { readJsonUsage } from "./readJsonUsage.mjs";

test("reads the cost and the tokens", () => {
  const stdout = JSON.stringify({ total_cost_usd: 0.25, usage: { input_tokens: 3, output_tokens: 4 } });
  assert.deepEqual(readJsonUsage(stdout), { costUsd: 0.25, tokens: { input: 3, cacheRead: 0, cacheWrite: 0, output: 4 } });
});

test("a call that failed also spent", () => {
  assert.deepEqual(readJsonUsage(JSON.stringify({ is_error: true, total_cost_usd: 0.1 })), { costUsd: 0.1, tokens: null });
});

test("a cost of zero is a report, not an absence", () => {
  assert.equal(readJsonUsage('{"total_cost_usd":0}').costUsd, 0);
});

test("output with no usage, empty or broken is not reported", () => {
  for (const stdout of ["", "{", "null", "[]", "{}", '{"total_cost_usd":"1"}']) assert.equal(readJsonUsage(stdout), null);
});
