import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { test } from "node:test";
import { priceResponse } from "./priceResponse.mjs";

const prices = JSON.parse(await readFile(new URL("./prices.json", import.meta.url), "utf8"));
const near = (actual, expected) => assert.ok(Math.abs(actual - expected) < 1e-9, `${actual} is not ${expected}`);

test("prices each kind of token, with the one-hour cache apart from the five-minute one", () => {
  const usage = { input_tokens: 1e6, output_tokens: 1e6, cache_read_input_tokens: 1e6, cache_creation_input_tokens: 2e6, cache_creation: { ephemeral_1h_input_tokens: 1e6 } };
  near(priceResponse("claude-opus-5-6", usage, prices), 4 + 20 + 0.2 + 8 + 5);
});

test("the fast mode costs the multiplier", () => near(priceResponse("claude-opus-5-6", { input_tokens: 1e6, speed: "fast" }, prices), 8));

test("the long prompt price starts above the limit, counting the cache", () => {
  near(priceResponse("claude-haiku-5-5", { input_tokens: 0, cache_read_input_tokens: 100_000 }, prices), 0.001);
  near(priceResponse("claude-haiku-5-5", { input_tokens: 1, cache_read_input_tokens: 100_000 }, prices), (0.5 + 100_000 * 0.05) / 1e6);
});

test("the date at the end of the model does not matter, and another model has no price", () => {
  near(priceResponse("claude-haiku-4-5-20251001", { input_tokens: 1e6 }, prices), 1);
  assert.equal(priceResponse("claude-opus-9", { input_tokens: 1 }, prices), null);
});

test("every price has every rate", () => {
  for (const [model, price] of Object.entries(prices.models)) {
    for (const rate of ["input", "cacheRead", "cacheWrite5m", "cacheWrite1h", "output"]) assert.ok(price[rate] > 0, `${model}.${rate}`);
  }
});
