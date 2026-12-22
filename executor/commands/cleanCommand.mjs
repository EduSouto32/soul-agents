// alma clean [--older-than <days>] [--yes]: deletes the record and the logs of old promoted executions. Without --yes it only shows them.
import { rm } from "node:fs/promises";
import { reasonToKeep } from "../control/reasonToKeep.mjs";
import { executionIsRunning } from "../execution/executionIsRunning.mjs";
import { listExecutions } from "../execution/listExecutions.mjs";
import { withLockedExecution } from "../execution/withLockedExecution.mjs";
import { BRANCH_PREFIX } from "../worktrees/branchPrefix.mjs";
import { listSoulAgentsWorktrees } from "../worktrees/listSoulAgentsWorktrees.mjs";
import { CommandError } from "./commandError.mjs";

const DEFAULT_DAYS = "14";

export const cleanCommand = {
  usage: "clean [--older-than <days>] [--yes]",
  summary: "Previews the old promoted executions; deletes them with --yes",
  options: { "older-than": { type: "string", default: DEFAULT_DAYS }, yes: { type: "boolean", default: false } },
  positionals: [0, 0],
  run: async ({ values, executionsFolder, repoRoot, now }) => {
    if (!/^\d+$/.test(values["older-than"])) throw new CommandError("--older-than takes a whole number of days");
    const olderThanDays = Number(values["older-than"]);
    const worktrees = await listSoulAgentsWorktrees({ repoRoot });
    const lines = [];
    for (const { id, folder, record, error } of await listExecutions(executionsFolder)) {
      const mine = worktrees.filter((worktree) => worktree.branch.startsWith(`${BRANCH_PREFIX}${id}/`)).length;
      const reason = reasonToKeep({ record, error, running: await executionIsRunning(folder), worktrees: mine, olderThanDays, now: now() });
      if (reason) {
        lines.push(`keep    ${id}: ${reason}`);
        continue;
      }
      if (values.yes) await withLockedExecution(folder, () => rm(folder, { recursive: true }));
      lines.push(`${values.yes ? "deleted" : "delete "} ${id}: ${record.objective}`);
    }
    if (lines.length === 0) return "No executions in this repository.";
    return values.yes ? lines.join("\n") : `${lines.join("\n")}\nNothing was deleted. Add --yes to delete.`;
  },
};
