import assert from "node:assert/strict";
import { test } from "node:test";
import { summarizeCalls } from "./summarizeCalls.mjs";

const call = (usage, seconds = 1) => ({ start: "2026-01-01T00:00:00.000Z", end: new Date(Date.UTC(2026, 0, 1, 0, 0, seconds)).toISOString(), usage });
const tokens = { input: 1, cacheRead: 2, cacheWrite: 3, output: 4 };

test("no calls: nothing reported, not zero", () => {
  assert.deepEqual(summarizeCalls([]), { calls: 0, costUsd: null, callsWithoutCost: 0, tokens: null, callsWithoutTokens: 0, milliseconds: 0 });
});

test("adds what was reported and counts what was not", () => {
  const spend = summarizeCalls([call({ costUsd: 0.5, tokens }), call({ costUsd: null, tokens }, 2), call(null)]);
  assert.deepEqual(spend, { calls: 3, costUsd: 0.5, callsWithoutCost: 2, tokens: { input: 2, cacheRead: 4, cacheWrite: 6, output: 8 }, callsWithoutTokens: 1, milliseconds: 4000 });
});
