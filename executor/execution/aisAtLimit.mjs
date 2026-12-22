// Which AIs a quota decision says are at the limit. "+codex-at-limit" may follow any of the decisions about Claude and Gemini. Pure function.
const CODEX = "+codex-at-limit";
const CLAUDE_AND_GEMINI = Object.freeze({ normal: [], "gemini-at-limit": ["Gemini"], "claude-at-limit": ["Claude"], "both-at-limit": ["Gemini", "Claude"] });

/** The decisions about Claude and Gemini. */
export const QUOTA_DECISIONS = Object.freeze(Object.keys(CLAUDE_AND_GEMINI));

export const codexAtLimit = (decision) => `${decision}${CODEX}`;

/** The decision without what it says of Codex. */
export const withoutCodex = (decision) => (decision.endsWith(CODEX) ? decision.slice(0, -CODEX.length) : decision);

/** @param {string} decision @returns {string[] | null} null: it is not a known decision */
export function aisAtLimit(decision) {
  const base = withoutCodex(decision);
  if (!Object.hasOwn(CLAUDE_AND_GEMINI, base)) return null;
  return [...CLAUDE_AND_GEMINI[base], ...(base === decision ? [] : ["Codex"])];
}
