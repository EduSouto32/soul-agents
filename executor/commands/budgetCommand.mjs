// alma budget [<execution>] [--max-calls <n>] [--max-cost-usd <n>] [--clear]: shows or changes the budget, also while it runs.
import { rm } from "node:fs/promises";
import path from "node:path";
import { BUDGET_FILE, readBudget, writeBudget } from "../control/budgetFile.mjs";
import { BUDGET_OPTIONS, budgetFromOptions } from "../control/budgetOptions.mjs";
import { formatBudget } from "../report/formatSpend.mjs";
import { readReport } from "../report/readReport.mjs";
import { CommandError } from "./commandError.mjs";
import { locateExecution } from "./locateExecution.mjs";

export const budgetCommand = {
  usage: "budget [<execution>] [--max-calls <n>] [--max-cost-usd <n>] [--clear]",
  summary: "Shows or changes the limits of the execution",
  options: { ...BUDGET_OPTIONS, clear: { type: "boolean", default: false } },
  positionals: [0, 1],
  run: async ({ positionals: [id], values, executionsFolder }) => {
    const folder = await locateExecution(executionsFolder, id);
    const changes = budgetFromOptions(values);
    if (values.clear && changes) throw new CommandError("use --clear alone, without new limits");
    if (values.clear) await rm(path.join(folder, BUDGET_FILE), { force: true });
    if (changes) {
      const current = (await readBudget(folder)) ?? { maxCalls: null, maxCostUsd: null };
      await writeBudget(folder, { maxCalls: changes.maxCalls ?? current.maxCalls, maxCostUsd: changes.maxCostUsd ?? current.maxCostUsd });
    }
    const report = await readReport(folder);
    const blind = report.budget?.maxCostUsd != null ? "\nOnly the cost the CLIs report counts: Claude reports it, Gemini may not. Use --max-calls to limit every AI." : "";
    return `Budget of ${report.id}: ${formatBudget(report.budget, report.total)}.${blind}`;
  },
};
