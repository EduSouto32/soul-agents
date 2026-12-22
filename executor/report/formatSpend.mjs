// The numbers of the reports as text. Pure functions.
import { totalTokens } from "../usage/tokens.mjs";

export const formatCount = (value) => value.toLocaleString("en-US");
export const formatUsd = (value) => `$${value.toFixed(2)}`;
export const plural = (count, noun) => `${formatCount(count)} ${noun}${count === 1 ? "" : "s"}`;

export function formatDuration(milliseconds) {
  const seconds = Math.round(milliseconds / 1000);
  if (seconds < 60) return `${seconds}s`;
  const minutes = Math.floor(seconds / 60);
  return minutes < 60 ? `${minutes}m ${seconds % 60}s` : `${Math.floor(minutes / 60)}h ${minutes % 60}m`;
}

/** "+" marks a sum that leaves out calls whose CLI reported nothing. @param {import("./summarizeCalls.mjs").Spend} spend */
export const formatCost = ({ costUsd, callsWithoutCost }) => (costUsd === null ? "-" : `${formatUsd(costUsd)}${callsWithoutCost > 0 ? "+" : ""}`);
export const formatTokens = ({ tokens, callsWithoutTokens }) => (tokens === null ? "-" : `${formatCount(totalTokens(tokens))}${callsWithoutTokens > 0 ? "+" : ""}`);

/** @param {import("../control/budgetFile.mjs").Budget | null} budget @param {import("./summarizeCalls.mjs").Spend} total */
export function formatBudget(budget, total) {
  if (budget === null) return "none";
  const limits = [];
  if (budget.maxCalls !== null) limits.push(`${total.calls} of ${plural(budget.maxCalls, "call")}`);
  if (budget.maxCostUsd !== null) limits.push(`${formatUsd(total.costUsd ?? 0)} of ${formatUsd(budget.maxCostUsd)} reported`);
  return limits.join(", ");
}
