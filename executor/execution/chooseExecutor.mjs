// Who runs a part, by its role, by the quota and by who has an adapter. Pure function.
import { executorsOf, ROLES } from "../plan/roles.mjs";
import { aisAtLimit } from "./aisAtLimit.mjs";

/** opencode runs on a free model: it does not spend the quota of any AI. */
const AI_OF_EXECUTOR = Object.freeze({ gemini: "Gemini", opencode: null, codex: "Codex", implementer: "Claude", tester: "Claude" });

/**
 * @typedef {{ executor: string, switchReason: string | null }} Choice
 * @param {object} input
 * @param {{ id: string, role: string, review?: boolean, executor?: string }} input.part executor: the one the plan chose
 * @param {{ id: string, role: string }[]} input.parts all the plan's parts, in its order
 * @param {string | null} input.decision the quota decision; null for those who stay at the limit
 * @param {string[]} input.available the executors with an adapter
 * @param {Choice | null} input.stored the choice recorded in the previous attempt
 * @returns {Choice | { wait: string }}
 */
export function chooseExecutor({ part, parts, decision, available, stored }) {
  const atLimit = decision === null ? [] : aisAtLimit(decision);
  // With both at the limit there is no one to drive or to check: wait for what would be free.
  if (["Claude", "Gemini"].every((ai) => atLimit.includes(ai))) return { wait: "Claude and Gemini are at the quota limit" };
  if (part.review === true && atLimit.includes("Claude")) {
    return { wait: "Claude at the quota limit, and the part requires review" };
  }

  const role = ROLES[part.role];
  const hasSlack = (executor) => !atLimit.includes(AI_OF_EXECUTOR[executor]);
  const canRun = (executor) => hasSlack(executor) && available.includes(executor);

  if (part.executor) {
    if (!available.includes(part.executor)) return { wait: `${part.executor} unavailable, and the plan chose it` };
    if (!hasSlack(part.executor)) return { wait: `${AI_OF_EXECUTOR[part.executor]} at the quota limit, and the plan chose it` };
    return { executor: part.executor, switchReason: null };
  }

  // The recorded choice only counts if the role still admits it: the part may have changed role between attempts.
  if (stored && executorsOf(part.role).includes(stored.executor) && canRun(stored.executor)) {
    return { executor: stored.executor, switchReason: stored.switchReason };
  }

  let executorOfTurn = executorOfTurnFor(part, parts, role);
  let switchReason = null;
  if (executorOfTurn !== role.executor && !available.includes(executorOfTurn)) {
    switchReason = `${executorOfTurn} unavailable: the part stays with ${role.executor}`;
    executorOfTurn = role.executor;
  }

  if (hasSlack(executorOfTurn)) {
    if (available.includes(executorOfTurn)) return { executor: executorOfTurn, switchReason };
    return { wait: `${executorOfTurn} unavailable` };
  }

  const quotaMessage = `${AI_OF_EXECUTOR[executorOfTurn]} at the quota limit`;
  if (role.backups.length === 0) return { wait: `${quotaMessage}, and the role "${part.role}" does not switch executor` };
  const backup = role.backups.find(canRun);
  if (!backup) return { wait: `${quotaMessage}, and no reserve can take it (${role.backups.join(", ")})` };
  return { executor: backup, switchReason: quotaMessage };
}

/** When split, the parts of the role alternate by their position in the plan: executor, first reserve, executor... */
function executorOfTurnFor(part, parts, role) {
  if (!role.splitWithBackup) return role.executor;
  const position = parts.filter((other) => other.role === part.role && !other.executor).findIndex((other) => other.id === part.id);
  if (position === -1) throw new Error(`part "${part.id}" is not in the plan`);
  return position % 2 === 0 ? role.executor : role.backups[0];
}
