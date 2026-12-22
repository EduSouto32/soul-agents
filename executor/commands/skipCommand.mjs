// alma skip <part>... [--why <text>] [--in <execution>]
import path from "node:path";
import { appendJournal } from "../control/journalFile.mjs";
import { skipParts } from "../execution/changeStoredPlan.mjs";
import { locateExecution } from "./locateExecution.mjs";

export const skipCommand = {
  usage: "skip <part>... [--why <text>] [--in <execution>]",
  summary: "Takes parts that are not ready out of a stopped execution",
  options: { why: { type: "string" }, in: { type: "string" } },
  positionals: [1, Infinity],
  run: async ({ positionals, values, executionsFolder, repoRoot, now }) => {
    const ids = [...new Set(positionals)];
    const folder = await locateExecution(executionsFolder, values.in);
    const { worktrees } = await skipParts({ executionFolder: folder, repoRoot, ids });
    await appendJournal(folder, { kind: "skip", text: `${ids.join(", ")}: ${values.why ?? "no reason given"}`, instant: now() });
    const id = path.basename(folder);
    return [`Skipped in ${id}: ${ids.join(", ")}. To continue: resume ${id}`, ...worktrees.map((worktree) => `Its worktree was kept: ${worktree}`)].join("\n");
  },
};
