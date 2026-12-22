// The usage in OpenCode's output (one JSON event per line): adds up the tokens and the cost of every step. Pure function.
import { addTokens, noTokens } from "./tokens.mjs";

const count = (value) => (Number.isFinite(value) && value >= 0 ? value : 0);

function readPart(line) {
  try {
    return JSON.parse(line)?.part ?? null;
  } catch {
    return null; // a cut or foreign line reports no usage
  }
}

/** @param {string} stdout @returns {import("./tokens.mjs").Usage | null} */
export function readEventUsage(stdout) {
  let tokens = null;
  let costUsd = null;
  for (const line of stdout.split(/\r?\n/)) {
    const part = readPart(line);
    if (Number.isFinite(part?.cost)) costUsd = (costUsd ?? 0) + part.cost;
    if (!Number.isFinite(part?.tokens?.input)) continue;
    const { input, output, reasoning, cache } = part.tokens;
    tokens = addTokens(tokens ?? noTokens(), {
      input: count(input), cacheRead: count(cache?.read), cacheWrite: count(cache?.write), output: count(output) + count(reasoning),
    });
  }
  return costUsd === null && tokens === null ? null : { costUsd, tokens };
}
