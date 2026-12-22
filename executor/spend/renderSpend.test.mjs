import assert from "node:assert/strict";
import { test } from "node:test";
import { buildSpend } from "./buildSpend.mjs";
import { renderSpend } from "./renderSpend.mjs";

const prices = { asOf: "2026-12-21", fastMultiplier: 2, models: { m: { input: 1, cacheRead: 1, cacheWrite5m: 1, cacheWrite1h: 1, output: 1 } } };
const render = (...responses) => renderSpend(buildSpend(responses, prices), prices);

test("a session without subagents has no line for them", () => {
  const text = render({ model: "m", usage: { input_tokens: 250_000, cache_read_input_tokens: 750_000 }, delegated: false });
  assert.match(text, /^Session: ~\$1\.00, 1 response, 1,000,000 tokens in \(75% from cache\), 0 out/);
  assert.doesNotMatch(text, /Subagents|Total/);
});

test("a model without a price is announced, not shown as free", () => {
  const text = render({ model: "z", usage: { input_tokens: 5 }, delegated: true });
  assert.match(text, /Subagents: no price/);
  assert.match(text, /1 response of a model with no price/);
});
