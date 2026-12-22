import assert from "node:assert/strict";
import { test } from "node:test";
import { addTokens, readUsageBlock, totalTokens } from "./tokens.mjs";

test("cache read that comes apart does not change the input", () => {
  assert.deepEqual(readUsageBlock({ input_tokens: 10, cache_read_input_tokens: 90, cache_creation_input_tokens: 5, output_tokens: 7 }), { input: 10, cacheRead: 90, cacheWrite: 5, output: 7 });
});

test("cached tokens reported inside the input are taken out of it", () => {
  assert.deepEqual(readUsageBlock({ input_tokens: 100, cached_input_tokens: 80, output_tokens: 7 }), { input: 20, cacheRead: 80, cacheWrite: 0, output: 7 });
});

test("more cached than input never gives a negative count", () => {
  assert.equal(readUsageBlock({ input_tokens: 10, cached_input_tokens: 30 }).input, 0);
});

test("a block with no token count is not reported, instead of zero", () => {
  for (const usage of [null, undefined, "x", {}, { input_tokens: "10" }, { output_tokens: -1 }]) assert.equal(readUsageBlock(usage), null);
});

test("adds field by field and totals all of them", () => {
  const one = { input: 1, cacheRead: 2, cacheWrite: 3, output: 4 };
  assert.deepEqual(addTokens(one, one), { input: 2, cacheRead: 4, cacheWrite: 6, output: 8 });
  assert.equal(totalTokens(one), 10);
});
