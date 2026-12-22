// A plan with parts taken out or put in. Pure functions; the result still goes through validatePlan.

/**
 * @param {import("./validatePlan.mjs").Plan} plan @param {string[]} ids
 * @returns {{ plan: import("./validatePlan.mjs").Plan, orphans: string[] }} orphans: the parts left that wait for one taken out
 */
export function planWithout(plan, ids) {
  const parts = plan.parts.filter((part) => !ids.includes(part.id));
  const orphans = parts.filter((part) => part.dependsOn?.some((id) => ids.includes(id))).map((part) => part.id);
  return { plan: { ...plan, parts }, orphans };
}

/** @param {import("./validatePlan.mjs").Plan} plan @param {import("./validatePlan.mjs").Part[]} parts */
export const planWith = (plan, parts) => ({ ...plan, parts: [...plan.parts, ...parts] });
