// Asks the quota to standards/quota.mjs (Claude and Gemini) and returns the decision. This is the standard reading; the tests inject another.
import { quotaExitDecision } from "./quotaExitDecision.mjs";
import { readQuotaText } from "./readQuotaText.mjs";

/** @returns {Promise<string>} "normal", "gemini-at-limit", "claude-at-limit" or "both-at-limit" */
export const readQuotaDecision = async () => quotaExitDecision(await readQuotaText());
