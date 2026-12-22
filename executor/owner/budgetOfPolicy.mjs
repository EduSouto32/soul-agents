// The budget a run starts with: each limit of the command wins over the saved one. Pure function.

/**
 * @param {import("../control/budgetFile.mjs").Budget | null} given @param {import("./policyFile.mjs").Policy} policy
 * @returns {import("../control/budgetFile.mjs").Budget | null}
 */
export function budgetOfPolicy(given, policy) {
  const budget = { maxCalls: given?.maxCalls ?? policy.maxCalls, maxCostUsd: given?.maxCostUsd ?? policy.maxCostUsd };
  return budget.maxCalls === null && budget.maxCostUsd === null ? null : budget;
}
