// The budget of an execution: <executionFolder>/budget.json. It stays apart from the record because the owner may change it while
// the execution runs, and the record has a single writer.
import path from "node:path";
import { ExecutionError } from "../execution/executionError.mjs";
import { writeJsonAtomic } from "../execution/writeJsonAtomic.mjs";
import { readJsonOrNull } from "./readJsonOrNull.mjs";

export const BUDGET_FILE = "budget.json";

/** @typedef {{ maxCalls: number | null, maxCostUsd: number | null }} Budget */

/** @param {{ maxCalls?: number | null, maxCostUsd?: number | null }} input @returns {Budget} @throws {ExecutionError} */
export function validateBudget({ maxCalls = null, maxCostUsd = null }) {
  if (maxCalls !== null && !(Number.isInteger(maxCalls) && maxCalls > 0)) throw new ExecutionError("invalid budget: the number of calls must be a whole number above zero");
  if (maxCostUsd !== null && !(Number.isFinite(maxCostUsd) && maxCostUsd > 0)) throw new ExecutionError("invalid budget: the cost in dollars must be a number above zero");
  return { maxCalls, maxCostUsd };
}

/** @returns {Promise<Budget | null>} null when the execution has no budget */
export async function readBudget(executionFolder) {
  const stored = await readJsonOrNull(path.join(executionFolder, BUDGET_FILE));
  return stored === null ? null : validateBudget(stored);
}

export async function writeBudget(executionFolder, budget) {
  await writeJsonAtomic(executionFolder, BUDGET_FILE, "budget", validateBudget(budget));
}
