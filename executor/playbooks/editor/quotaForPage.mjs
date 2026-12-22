// The quota as the page shows it, from what standards/quota.mjs prints. Pure function. The account's name stays out.
import { withoutCodex } from "../../execution/aisAtLimit.mjs";
import { quotaExitDecision } from "../../execution/quotaExitDecision.mjs";
import { SHOWN_DECISIONS } from "../flow/roleRoutes.mjs";

/** @param {string} text @returns {{ decision: string, readings: string[] }} */
export function quotaForPage(text) {
  const decision = quotaExitDecision(text);
  return {
    decision: SHOWN_DECISIONS.includes(decision) ? decision : withoutCodex(decision),
    readings: [...text.matchAll(/^(Claude|Gemini|Codex)[^:]*: (.+)$/gm)].map(([, ai, reading]) => `${ai} ${reading.trim()}`),
  };
}
