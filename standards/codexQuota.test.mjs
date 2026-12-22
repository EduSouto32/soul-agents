import assert from "node:assert/strict";
import { test } from "node:test";
import { readCodexQuota } from "./codexQuota.mjs";

const window = (usedPercent, windowDurationMins) => ({ usedPercent, windowDurationMins });

test("names each window by its length, whatever the plan has", () => {
  assert.deepEqual(readCodexQuota({ rateLimits: { primary: window(12, 300), secondary: window(40, 10080) } }), { windows: [{ name: "5h", used: 12 }, { name: "7d", used: 40 }], reached: false });
  assert.deepEqual(readCodexQuota({ rateLimits: { primary: window(0, 43200), secondary: null } }).windows, [{ name: "30d", used: 0 }]);
});
test("a limit already reached counts even without windows", () => {
  assert.deepEqual(readCodexQuota({ ordinaryUsageAllowed: false, rateLimits: {} }), { windows: [], reached: true });
  assert.equal(readCodexQuota({ rateLimits: { primary: window(100, 300), rateLimitReachedType: "x" } }).reached, true);
});
test("another answer is an unknown quota", () => {
  for (const result of [undefined, null, {}, { rateLimits: {} }]) assert.equal(readCodexQuota(result), null);
});
