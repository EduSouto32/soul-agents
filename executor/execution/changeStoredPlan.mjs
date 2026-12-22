// Changes the parts of an execution that is not running: the stored plan and the record change together, under its lock.
import { validatePlan } from "../plan/validatePlan.mjs";
import { planWith, planWithout } from "../plan/changePlan.mjs";
import { ExecutionError } from "./executionError.mjs";
import { newPartRecord } from "./executionRecord.mjs";
import { integrationBranchName } from "../worktrees/integrationBranchName.mjs";
import { localBranchExists } from "./localBranchExists.mjs";
import { readMergesInIntegration } from "./readMergesInIntegration.mjs";
import { readRecord } from "./readRecord.mjs";
import { readStoredPlan } from "./readStoredPlan.mjs";
import { withLockedExecution } from "./withLockedExecution.mjs";
import { writePlan } from "./writePlan.mjs";
import { writeRecord } from "./writeRecord.mjs";

const SKIPPABLE_STATES = Object.freeze(["pending", "failed", "blocked", "awaiting-review"]);

/**
 * Takes parts that are not ready out of the execution. Their calls stay in the record, and so do their worktrees on disk.
 * @param {{ executionFolder: string, repoRoot: string, ids: string[] }} data
 * @returns {Promise<{ worktrees: string[] }>} the folders of the parts' worktrees, for the owner to look at or remove
 * @throws {ExecutionError} nothing was changed
 */
export const skipParts = ({ executionFolder, repoRoot, ids }) => changeUnderLock(executionFolder, async (plan, record) => {
  const parts = ids.map((id) => record.parts.find((part) => part.id === id) ?? refuse(`part ${JSON.stringify(id)} is not in execution ${record.id}`));
  const fixed = parts.filter((part) => !SKIPPABLE_STATES.includes(part.state));
  if (fixed.length > 0) refuse(`only a part that is not ready can be skipped: ${fixed.map((part) => `${part.id} (${part.state})`).join(", ")}`);
  const merged = await mergedParts(repoRoot, record, ids);
  if (merged.length > 0) refuse(`already in the integration, although the record does not say so: ${merged.join(", ")}; resume the execution instead`);
  const { plan: next, orphans } = planWithout(plan, ids);
  if (orphans.length > 0) refuse(`these parts wait for what would be skipped: ${orphans.join(", ")}; skip them too, or add their replacement first`);
  if (next.parts.length === 0) refuse("skipping these would leave the execution without parts");
  return {
    plan: next,
    nextRecord: () => ({ ...record, parts: record.parts.filter((part) => !ids.includes(part.id)) }),
    result: { worktrees: parts.flatMap((part) => (part.worktree ? [part.worktree.folder] : [])) },
  };
});

/**
 * Puts new parts in the execution, also in a finished one that was not promoted: it goes back to incomplete, and the resume runs them.
 * @param {{ executionFolder: string, parts: import("../plan/validatePlan.mjs").Part[] }} data
 * @throws {ExecutionError} nothing was changed
 */
export const addParts = ({ executionFolder, parts }) => changeUnderLock(executionFolder, async (plan, record) => ({
  plan: planWith(plan, parts),
  nextRecord: () => ({
    ...record, parts: [...record.parts, ...parts.map(newPartRecord)],
    ...(record.status === "completed" && { status: "incomplete", reason: "parts added after it was completed", finalCheck: null }),
  }),
}));

/** `change` gives the next plan and how to build the next record, which only happens once that plan is known to be valid. */
function changeUnderLock(executionFolder, change) {
  return withLockedExecution(executionFolder, async () => {
    const record = await readRecord(executionFolder);
    if (record.promotion) refuse(`execution ${record.id} was already promoted: start another one`);
    const { plan } = await readStoredPlan(executionFolder, record);
    const next = await change(plan, record);
    const { valid, errors } = validatePlan(next.plan);
    if (!valid) refuse(`the plan would not be valid: ${errors.join("; ")}`);
    await writePlan(executionFolder, next.plan);
    try {
      await writeRecord(executionFolder, next.nextRecord());
    } catch (error) {
      await writePlan(executionFolder, plan); // the two must agree, or the resume refuses the execution
      throw error;
    }
    return next.result;
  });
}

async function mergedParts(repoRoot, record, partIds) {
  const integrationBranch = integrationBranchName(record.id);
  if (!(await localBranchExists({ repoRoot, branch: integrationBranch }))) return [];
  return [...(await readMergesInIntegration({ repoRoot, base: record.base, integrationBranch, partIds }))];
}

function refuse(message) {
  throw new ExecutionError(message);
}
