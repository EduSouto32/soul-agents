// The errors of a plan that has a part whose main executor has no adapter. The reserve is optional and does not count:
// without it, chooseExecutor leaves the part with the main executor or waiting. Pure function.
import { ROLES } from "../plan/roles.mjs";

/**
 * @param {{ parts: { id: string, role: string, executor?: string }[] }} plan already validated plan
 * @param {string[]} executorsWithAdapter
 * @returns {string[]}
 */
export function executorsWithoutAdapter(plan, executorsWithAdapter) {
  return plan.parts
    .map((part) => ({ ...part, executor: part.executor ?? ROLES[part.role].executor }))
    .filter(({ executor }) => !executorsWithAdapter.includes(executor))
    .map(({ id, role, executor }) => `part "${id}": the role "${role}" belongs to executor "${executor}", which has no adapter`);
}
