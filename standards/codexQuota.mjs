// Reads the answer of codex's account/rateLimits/read. Its windows change with the plan (5 hours and a week, or 30 days). Pure function.
const MINUTES_PER_HOUR = 60;
const MINUTES_PER_DAY = 1440;

const nameOf = (minutes) => (minutes % MINUTES_PER_DAY === 0 ? `${minutes / MINUTES_PER_DAY}d` : `${Math.round(minutes / MINUTES_PER_HOUR)}h`);

/** @typedef {{ windows: { name: string, used: number }[], reached: boolean }} CodexQuota reached: OpenAI already refuses new work */
/** @param {unknown} result @returns {CodexQuota | null} */
export function readCodexQuota(result) {
  const limits = result?.rateLimits;
  if (!limits || typeof limits !== "object") return null;
  const windows = [limits.primary, limits.secondary]
    .filter((window) => Number.isFinite(window?.usedPercent) && Number.isFinite(window?.windowDurationMins))
    .map(({ usedPercent, windowDurationMins }) => ({ name: nameOf(windowDurationMins), used: usedPercent }));
  const reached = result.ordinaryUsageAllowed === false || typeof limits.rateLimitReachedType === "string";
  return windows.length > 0 || reached ? { windows, reached } : null;
}
