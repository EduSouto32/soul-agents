// Decides whether the work continues normally or switches AI, according to the worst window of each one. Pure function.

/** Highest usage among the known windows, or null. @returns {number | null} */
export function worstWindow(quota) {
  if (!quota || typeof quota !== "object") return null;
  const values = [quota.session, quota.week].filter((v) => typeof v === "number" && Number.isFinite(v));
  return values.length > 0 ? Math.max(...values) : null;
}

const reachesLimit = (codex, limit) => Boolean(codex) && (codex.reached || codex.windows.some(({ used }) => used >= limit));

/**
 * Evaluates Claude, Gemini and Codex against the percentage limit (default: 80%).
 * Unknown quota (null) does not count as at the limit.
 *
 * @param {{
 *   claude: { session: number | null, week: number | null } | null | undefined,
 *   gemini: { session: number | null, week: number | null } | null | undefined,
 *   codex?: import("./codexQuota.mjs").CodexQuota | null,
 *   limit?: number
 * }} input
 * @returns {string} "normal", "gemini-at-limit", "claude-at-limit" or "both-at-limit", followed by "+codex-at-limit" when it is too
 */
export const decideByQuota = ({ claude, gemini, codex = null, limit = 80 }) => `${decideClaudeAndGemini(claude, gemini, limit)}${reachesLimit(codex, limit) ? "+codex-at-limit" : ""}`;

function decideClaudeAndGemini(claude, gemini, limit) {
  const worstClaude = worstWindow(claude);
  const worstGemini = worstWindow(gemini);

  const claudeAtLimit = worstClaude !== null && worstClaude >= limit;
  const geminiAtLimit = worstGemini !== null && worstGemini >= limit;

  if (claudeAtLimit && geminiAtLimit) return "both-at-limit";
  if (claudeAtLimit) return "claude-at-limit";
  if (geminiAtLimit) return "gemini-at-limit";
  return "normal";
}
