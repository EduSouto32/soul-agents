// Adds up the calls to the AIs. What a CLI did not report is counted apart, never as zero. Pure function.
import { addTokens, noTokens } from "../usage/tokens.mjs";

/**
 * @typedef {{ calls: number, costUsd: number | null, callsWithoutCost: number, tokens: import("../usage/tokens.mjs").Tokens | null, callsWithoutTokens: number, milliseconds: number }} Spend
 * @param {import("../usage/createMeter.mjs").Call[]} calls @returns {Spend}
 */
export function summarizeCalls(calls) {
  const costs = calls.map((call) => call.usage?.costUsd ?? null).filter((cost) => cost !== null);
  const tokens = calls.map((call) => call.usage?.tokens ?? null).filter((item) => item !== null);
  return {
    calls: calls.length,
    costUsd: costs.length > 0 ? costs.reduce((sum, cost) => sum + cost, 0) : null,
    callsWithoutCost: calls.length - costs.length,
    tokens: tokens.length > 0 ? tokens.reduce(addTokens, noTokens()) : null,
    callsWithoutTokens: calls.length - tokens.length,
    milliseconds: calls.reduce((sum, call) => sum + Math.max(0, Date.parse(call.end) - Date.parse(call.start)), 0),
  };
}
