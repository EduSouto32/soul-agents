// Whether the execution's budget is used up. Pure function.

/**
 * @param {import("./budgetFile.mjs").Budget | null} budget
 * @param {import("../usage/createMeter.mjs").Call[]} calls
 * @param {number} [started] parts that started and have no call in the record yet
 * @returns {string | null} the reason, or null while there is room
 */
export function budgetReason(budget, calls, started = 0) {
  if (budget === null) return null;
  const { maxCalls, maxCostUsd } = budget;
  if (maxCalls !== null && calls.length + started >= maxCalls) return `budget reached: ${maxCalls} calls`;
  const cost = calls.reduce((sum, call) => sum + (call.usage?.costUsd ?? 0), 0);
  if (maxCostUsd !== null && cost >= maxCostUsd) return `budget reached: $${cost.toFixed(2)} of $${maxCostUsd.toFixed(2)} reported`;
  return null;
}
