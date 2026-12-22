// What a run of the plan would do now: who takes each part, how many calls and what similar calls cost. Pure function.
import { chooseExecutor } from "../execution/chooseExecutor.mjs";

const REVIEWER = "reviewer";

/**
 * @param {{
 *   plan: import("../plan/validatePlan.mjs").Plan, waves: string[][], decision: string, available: string[],
 *   modelOf: (executor: string, role?: string) => string, averages: ReturnType<typeof import("./averageCosts.mjs").averageCosts>
 * }} data
 */
export function buildPreview({ plan, waves, decision, available, modelOf, averages }) {
  const byId = new Map(plan.parts.map((part) => [part.id, part]));
  const describe = (id) => {
    const part = byId.get(id);
    const { executor = null, switchReason = null, wait = null } = chooseExecutor({ part, parts: plan.parts, decision, available, stored: null });
    return { id, role: part.role, review: part.review === true, executor, model: executor && modelOf(executor, part.role), switchReason, wait };
  };
  const described = waves.map((wave) => wave.map(describe));
  const running = described.flat().filter((part) => part.executor !== null);
  const reviewed = running.filter((part) => part.review);
  const least = [...running.map((part) => part.executor), ...reviewed.map(() => REVIEWER)];
  const most = [...least, ...reviewed.flatMap((part) => [part.executor, REVIEWER])]; // every review asks for its one fix
  return { waves: described, calls: { least: least.length, most: most.length }, cost: { least: estimate(least, averages), most: estimate(most, averages) } };
}

/** @returns {{ costUsd: number | null, withoutHistory: string[] }} */
function estimate(executors, averages) {
  const known = executors.filter((executor) => averages[executor]);
  return {
    costUsd: known.length > 0 ? known.reduce((sum, executor) => sum + averages[executor].costUsd, 0) : null,
    withoutHistory: [...new Set(executors.filter((executor) => !averages[executor]))],
  };
}
