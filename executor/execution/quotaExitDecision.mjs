// Extracts the decision from standards/quota.mjs output (the line "Decision: <decision> — ..."). Pure function.
import { aisAtLimit } from "./aisAtLimit.mjs";
import { ExecutionError } from "./executionError.mjs";

/** @param {string} output @returns {string} */
export function quotaExitDecision(output) {
  const decision = /^Decision: (\S+)/m.exec(output)?.[1];
  if (decision === undefined || aisAtLimit(decision) === null) {
    throw new ExecutionError(`the quota output has no known decision: ${JSON.stringify(output.slice(0, 200))}`);
  }
  return decision;
}
