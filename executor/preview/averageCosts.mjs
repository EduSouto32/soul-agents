// What a call of each executor cost on average in the past executions, counting only the calls that reported a cost. Pure function.

/** @param {import("../usage/createMeter.mjs").Call[]} calls @returns {Record<string, { costUsd: number, calls: number }>} */
export function averageCosts(calls) {
  const sums = {};
  for (const { executor, usage } of calls) {
    if (usage?.costUsd == null) continue;
    const sum = (sums[executor] ??= { costUsd: 0, calls: 0 });
    sum.costUsd += usage.costUsd;
    sum.calls++;
  }
  return Object.fromEntries(Object.entries(sums).map(([executor, sum]) => [executor, { costUsd: sum.costUsd / sum.calls, calls: sum.calls }]));
}
