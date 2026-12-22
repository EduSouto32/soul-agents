// The calls and the cost of a preview, in words. Pure functions.
import { formatUsd, plural } from "../report/formatSpend.mjs";

/** @typedef {ReturnType<typeof import("./buildPreview.mjs").buildPreview>} Preview */

/** @param {Preview["calls"]} calls */
export const describeCalls = ({ least, most }) => (least === most ? plural(least, "call") : `${least} to ${most}, depending on what the reviews find`);

/** @param {Preview["cost"]} cost */
export function describeCost({ least, most }) {
  if (least.costUsd === null) return "no past call reported one, so there is no estimate";
  const range = least.costUsd === most.costUsd ? formatUsd(least.costUsd) : `${formatUsd(least.costUsd)} to ${formatUsd(most.costUsd)}`;
  const without = most.withoutHistory.length > 0 ? `; without ${most.withoutHistory.join(", ")}, which never reported a cost` : "";
  return `about ${range}, from the past executions here${without}`;
}
