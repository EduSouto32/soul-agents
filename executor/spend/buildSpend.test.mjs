import assert from "node:assert/strict";
import { test } from "node:test";
import { buildSpend } from "./buildSpend.mjs";

const prices = { fastMultiplier: 2, models: { m: { input: 1, cacheRead: 1, cacheWrite5m: 1, cacheWrite1h: 1, output: 1 } } };
const response = (model, input_tokens, delegated = false) => ({ model, usage: { input_tokens }, delegated });

test("keeps the subagents apart from the session and adds both", () => {
  const spend = buildSpend([response("m", 1e6), response("m", 2e6, true)], prices);
  assert.deepEqual([spend.lead.costUsd, spend.delegated.costUsd, spend.total.costUsd], [1, 2, 3]);
  assert.equal(spend.lead.models.m.responses, 1);
});

test("a model without a price stays out of the cost and is counted", () => {
  const { total } = buildSpend([response("m", 1e6), response("other", 5)], prices);
  assert.deepEqual([total.costUsd, total.unpricedResponses], [1, 1]);
});

test("messages without tokens are not responses, and an empty session costs zero", () => {
  assert.equal(buildSpend([response("<synthetic>", 0)], prices).total.responses, 0);
  assert.equal(buildSpend([], prices).total.costUsd, 0);
});
