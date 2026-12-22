// The command line options that set a budget, shared by run.mjs and `alma budget`. Pure.

export const BUDGET_OPTIONS = Object.freeze({ "max-calls": { type: "string" }, "max-cost-usd": { type: "string" } });

const toNumber = (text) => (text === undefined ? null : text.trim() === "" ? NaN : Number(text));

/** @param {Record<string, unknown>} values from parseArgs @returns {{ maxCalls: number | null, maxCostUsd: number | null } | null} null when none was given */
export function budgetFromOptions(values) {
  const budget = { maxCalls: toNumber(values["max-calls"]), maxCostUsd: toNumber(values["max-cost-usd"]) };
  return budget.maxCalls === null && budget.maxCostUsd === null ? null : budget;
}
