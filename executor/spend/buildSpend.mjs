// The spend of a session per model, apart for the main session and for its subagents. Pure function.
import { addTokens, noTokens, readUsageBlock, totalTokens } from "../usage/tokens.mjs";
import { priceResponse } from "./priceResponse.mjs";

/**
 * @typedef {{ responses: number, tokens: import("../usage/tokens.mjs").Tokens, costUsd: number, unpricedResponses: number }} Sum
 * @param {import("./readSession.mjs").SessionResponse[]} responses @param {object} prices
 * @returns {{ lead: Sum & { models: Record<string, Sum> }, delegated: Sum & { models: Record<string, Sum> }, total: Sum }}
 */
export function buildSpend(responses, prices) {
  // Messages Claude Code writes by itself (model "<synthetic>") use no tokens.
  const real = responses.map((item) => ({ ...item, tokens: readUsageBlock(item.usage) })).filter(({ tokens }) => tokens && totalTokens(tokens) > 0);
  const lead = real.filter((item) => !item.delegated);
  const delegated = real.filter((item) => item.delegated);
  return { lead: withModels(lead, prices), delegated: withModels(delegated, prices), total: sum(real, prices) };
}

function withModels(responses, prices) {
  const models = [...new Set(responses.map((item) => item.model))].sort();
  return { ...sum(responses, prices), models: Object.fromEntries(models.map((model) => [model, sum(responses.filter((item) => item.model === model), prices)])) };
}

function sum(responses, prices) {
  const result = { responses: responses.length, tokens: noTokens(), costUsd: 0, unpricedResponses: 0 };
  for (const { model, usage, tokens } of responses) {
    result.tokens = addTokens(result.tokens, tokens);
    const cost = priceResponse(model, usage, prices);
    if (cost === null) result.unpricedResponses++;
    else result.costUsd += cost;
  }
  return result;
}
