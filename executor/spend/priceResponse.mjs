// The list price of one response of a Claude session. Pure function. Each response is priced alone, because a long prompt and
// the fast mode change the price of that response only.
import { readUsageBlock } from "../usage/tokens.mjs";

const MILLION = 1_000_000;
const DATE_SUFFIX = /-\d{8}$/;

/**
 * @param {string} model @param {object} usage the response's `usage` block
 * @param {{ fastMultiplier: number, models: Record<string, object> }} prices
 * @returns {number | null} dollars, or null for a model without a price: a similar one is never used in its place
 */
export function priceResponse(model, usage, prices) {
  const price = prices.models[model.replace(DATE_SUFFIX, "")];
  const tokens = readUsageBlock(usage);
  if (!price || !tokens) return null;
  const prompt = tokens.input + tokens.cacheRead + tokens.cacheWrite;
  const rates = price.longPrompt && prompt > price.longPrompt.above ? price.longPrompt : price;
  const written1h = Math.min(tokens.cacheWrite, usage.cache_creation?.ephemeral_1h_input_tokens ?? 0);
  const dollars = tokens.input * rates.input + tokens.cacheRead * rates.cacheRead + tokens.output * rates.output
    + written1h * rates.cacheWrite1h + (tokens.cacheWrite - written1h) * rates.cacheWrite5m;
  return (dollars / MILLION) * (usage.speed === "fast" ? prices.fastMultiplier : 1);
}
