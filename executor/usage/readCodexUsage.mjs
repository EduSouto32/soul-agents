// The usage in codex's output (exec --json): the tokens of the turn. Codex reports no cost. Pure function.
import { readUsageBlock } from "./tokens.mjs";

function readEvent(line) {
  try {
    return JSON.parse(line);
  } catch {
    return null; // a cut line reports no usage
  }
}

/** @param {string} stdout @returns {import("./tokens.mjs").Usage | null} */
export function readCodexUsage(stdout) {
  const turn = stdout.split(/\r?\n/).map(readEvent).findLast((event) => event?.type === "turn.completed");
  const tokens = readUsageBlock(turn?.usage);
  return tokens === null ? null : { costUsd: null, tokens };
}
