// The usage in the single JSON document that claude and agy print. It also reads the document of a call that failed: the
// tokens were spent all the same. Pure function; output it cannot read is "not reported", because the adapter already raises that error.
import { readUsageBlock } from "./tokens.mjs";

/** @param {string} stdout @returns {import("./tokens.mjs").Usage | null} */
export function readJsonUsage(stdout) {
  let document;
  try {
    document = JSON.parse(stdout);
  } catch {
    return null;
  }
  const costUsd = Number.isFinite(document?.total_cost_usd) ? document.total_cost_usd : null;
  const tokens = readUsageBlock(document?.usage);
  return costUsd === null && tokens === null ? null : { costUsd, tokens };
}
