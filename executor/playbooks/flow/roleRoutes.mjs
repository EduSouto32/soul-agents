// Who takes each role in each situation of the quota, with the same rule the executor uses. Pure function.
import { chooseExecutor } from "../../execution/chooseExecutor.mjs";
import { codexAtLimit, QUOTA_DECISIONS } from "../../execution/aisAtLimit.mjs";
import { ROLES } from "../../plan/roles.mjs";

/** Codex only takes over from Gemini, so its own limit only matters there. */
export const SHOWN_DECISIONS = Object.freeze([...QUOTA_DECISIONS, codexAtLimit("gemini-at-limit")]);

/**
 * @param {(executor: string, role?: string) => string} modelOf @param {string[]} available
 * @returns {Record<string, Record<string, { who: string[], note: string | null }>>} by decision and role; no one in `who`: the part waits, for the reason in the note
 */
export function roleRoutes(modelOf, available) {
  return Object.fromEntries(SHOWN_DECISIONS.map((decision) => [decision, Object.fromEntries(Object.entries(ROLES).map(([role, { reviewRequired }]) => {
    const parts = ["a", "b"].map((id) => ({ id, role, review: reviewRequired })); // two, because a role may alternate
    const choices = parts.map((part) => chooseExecutor({ part, parts, decision, available, stored: null }));
    const who = choices.filter((choice) => choice.executor).map(({ executor }) => `${executor} · ${modelOf(executor, role).split("/").at(-1)}`);
    return [role, { who: [...new Set(who)], note: choices.map((choice) => choice.wait ?? choice.switchReason).find(Boolean) ?? null }];
  }))]));
}
