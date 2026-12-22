// The quota as the page shows it, from what standards/quota.mjs prints. Pure function. The account's name stays out.
import { quotaExitDecision } from "../../execution/quotaExitDecision.mjs";

/** @param {string} text @returns {{ decision: string, readings: string[] }} */
export const quotaForPage = (text) => ({
  decision: quotaExitDecision(text),
  readings: [...text.matchAll(/^(Claude|Gemini)[^:]*: (.+)$/gm)].map(([, ai, reading]) => `${ai} ${reading.trim()}`),
});
