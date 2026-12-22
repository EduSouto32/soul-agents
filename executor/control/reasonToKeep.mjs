// Why an execution's folder must stay. Only one that was promoted and is old has nothing left to give. Pure function.

const DAY_MS = 86_400_000;

/**
 * @param {{ record: import("../execution/executionRecord.mjs").ExecutionRecord | null, error: string | null, running: boolean, worktrees: number, olderThanDays: number, now: Date }} data
 * @returns {string | null} the reason to keep it, or null when it may be deleted
 */
export function reasonToKeep({ record, error, running, worktrees, olderThanDays, now }) {
  if (error || !record) return "its record cannot be read";
  if (running) return "it is running";
  if (record.status !== "completed") return "it did not finish";
  if (!record.promotion) return "it was not promoted";
  if (worktrees > 0) return `it still has ${worktrees} worktree${worktrees === 1 ? "" : "s"}`;
  const age = now - Date.parse(record.promotion.instant);
  return age >= olderThanDays * DAY_MS ? null : `it was promoted less than ${olderThanDays} days ago`;
}
