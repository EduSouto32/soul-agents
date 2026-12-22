// alma dry-run <plan.json> [--max-calls <n>] [--max-cost-usd <n>] [--html [--no-open]]
import path from "node:path";
import { BUDGET_OPTIONS, budgetFromOptions } from "../control/budgetOptions.mjs";
import { validateBudget } from "../control/budgetFile.mjs";
import { boardPage } from "../board/boardPage.mjs";
import { previewBoard } from "../board/previewBoard.mjs";
import { findOpencode } from "../adapters/opencode/findOpencode.mjs";
import { listExecutions } from "../execution/listExecutions.mjs";
import { readQuotaDecision } from "../execution/readQuotaDecision.mjs";
import { budgetOfPolicy } from "../owner/budgetOfPolicy.mjs";
import { readPolicy } from "../owner/policyFile.mjs";
import { writePage } from "../page/writePage.mjs";
import { availableExecutors } from "../plan/availableExecutors.mjs";
import { readExecutorModels } from "../plan/executorModels.mjs";
import { readPlan } from "../plan/readPlan.mjs";
import { readPlaybooks } from "../playbooks/playbookFiles.mjs";
import { averageCosts } from "../preview/averageCosts.mjs";
import { buildPreview } from "../preview/buildPreview.mjs";
import { renderPreview } from "../preview/renderPreview.mjs";
import { formatBudget } from "../report/formatSpend.mjs";
import { summarizeCalls } from "../report/summarizeCalls.mjs";
import { runGit } from "../worktrees/runGit.mjs";
import { CommandError } from "./commandError.mjs";

export const dryRunCommand = {
  usage: "dry-run <plan.json> [--max-calls <n>] [--max-cost-usd <n>] [--html [--no-open]]",
  summary: "Shows who would run each part, the calls and the cost, without starting",
  options: { ...BUDGET_OPTIONS, html: { type: "boolean", default: false }, "no-open": { type: "boolean", default: false } },
  positionals: [1, 1],
  run: async ({ positionals: [file], values, folder, repoRoot, executionsFolder, ownerFolder }) => {
    const { plan, valid, errors, waves } = await readPlan(path.resolve(folder, file));
    if (!valid) throw new CommandError(`Invalid plan:\n${errors.map((error) => `- ${error}`).join("\n")}`);
    const [decision, executions, modelOf, policy, playbooks, changes] = await Promise.all([
      readQuotaDecision(), listExecutions(executionsFolder), readExecutorModels(), readPolicy(ownerFolder), readPlaybooks(ownerFolder),
      runGit(["status", "--porcelain"], { cwd: repoRoot }),
    ]);
    const budget = budgetOfPolicy(budgetFromOptions(values), policy);
    if (budget) validateBudget(budget);
    const available = availableExecutors({ opencode: findOpencode() !== null });
    const averages = averageCosts(executions.flatMap(({ record }) => record?.calls ?? []));
    const warnings = [
      ...(changes.trim() ? ["there are changes without a commit; the parts will not see them"] : []),
      ...(plan.playbook && !Object.hasOwn(playbooks, plan.playbook) ? [`the playbook ${plan.playbook} does not exist`] : []),
    ];
    const preview = buildPreview({ plan, waves, decision, available, modelOf, averages });
    const context = { decision, budget: formatBudget(budget, summarizeCalls([])), warnings };
    if (!values.html) return renderPreview(preview, context);
    return writePage({ file: path.join(ownerFolder, "preview.html"), html: boardPage(previewBoard({ plan, preview, averages, ...context })), open: !values["no-open"] });
  },
};
