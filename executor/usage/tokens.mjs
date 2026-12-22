// The tokens of a call in one format, whatever CLI reported them. Pure functions.

/** @typedef {{ input: number, cacheRead: number, cacheWrite: number, output: number }} Tokens input leaves out what came from the cache */
/** @typedef {{ costUsd: number | null, tokens: Tokens | null }} Usage null is "the CLI did not report it", never zero */

export const TOKEN_FIELDS = Object.freeze(["input", "cacheRead", "cacheWrite", "output"]);

const isCount = (value) => Number.isFinite(value) && value >= 0;
const count = (value) => (isCount(value) ? value : 0);

/** @returns {Tokens} */
export const noTokens = () => ({ input: 0, cacheRead: 0, cacheWrite: 0, output: 0 });

/** @param {Tokens} a @param {Tokens} b @returns {Tokens} */
export function addTokens(a, b) {
  return Object.fromEntries(TOKEN_FIELDS.map((field) => [field, a[field] + b[field]]));
}

/** @param {Tokens} tokens */
export const totalTokens = (tokens) => TOKEN_FIELDS.reduce((sum, field) => sum + tokens[field], 0);

/**
 * Reads the snake_case `usage` block that claude and agy print. `cached_input_tokens` is a part of `input_tokens`;
 * `cache_read_input_tokens` comes apart from it.
 * @param {unknown} usage @returns {Tokens | null} null when there is no token count in it
 */
export function readUsageBlock(usage) {
  if (usage === null || typeof usage !== "object") return null;
  if (!isCount(usage.input_tokens) && !isCount(usage.output_tokens)) return null;
  const cachedInside = count(usage.cached_input_tokens);
  return {
    input: Math.max(0, count(usage.input_tokens) - cachedInside),
    cacheRead: cachedInside + count(usage.cache_read_input_tokens),
    cacheWrite: count(usage.cache_creation_input_tokens),
    output: count(usage.output_tokens),
  };
}
