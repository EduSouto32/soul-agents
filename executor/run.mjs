#!/usr/bin/env node
// node executor/run.mjs <plan.json> [--base <ref>] [--ignore-limit] [--max-calls <n>] [--max-cost-usd <n>] [--max-parallel <n>]
// Runs the plan. Exit: 0 all ready, 1 failed, blocked, was interrupted or had an infrastructure error,
// 3 stopped by the quota, 4 stopped by the budget, 2 wrong usage or plan refused.
import { parseArgs } from "node:util";
import { runPlan } from "./execution/runPlan.mjs";
import { BUDGET_OPTIONS, budgetFromOptions } from "./control/budgetOptions.mjs";
import { MAX_PARALLEL_OPTION, maxParallelFromOptions } from "./control/maxParallelOption.mjs";
import { budgetOfPolicy } from "./owner/budgetOfPolicy.mjs";
import { ownerFolder } from "./owner/ownerFolder.mjs";
import { readPolicy } from "./owner/policyFile.mjs";
import { buildAdapters } from "./buildAdapters.mjs";
import { readPlan } from "./plan/readPlan.mjs";
import { refuse, runExecutorCommand } from "./runExecutorCommand.mjs";

const USAGE = "Usage: node executor/run.mjs <plan.json> [--base <ref>] [--ignore-limit] [--max-calls <n>] [--max-cost-usd <n>] [--max-parallel <n>]";

async function main() {
  let args;
  try {
    args = parseArgs({
      allowPositionals: true,
      options: { base: { type: "string" }, "ignore-limit": { type: "boolean", default: false }, ...BUDGET_OPTIONS, ...MAX_PARALLEL_OPTION },
    });
  } catch (error) {
    return refuse(`${error.message}\n${USAGE}`);
  }
  const [planPath, ...extra] = args.positionals;
  if (!planPath || extra.length > 0) return refuse(USAGE);

  const { plan, valid, errors } = await readPlan(planPath);
  if (!valid) return refuse(`Invalid plan:\n${errors.map((error) => `- ${error}`).join("\n")}`);

  await runExecutorCommand(async ({ repoRoot, tempFolder, executionsFolder, signal, warn, onFinish }) => {
    const policy = await readPolicy(ownerFolder());
    const maxConcurrent = maxParallelFromOptions(args.values) ?? policy.maxParallel ?? undefined;
    const assembly = await buildAdapters({ plan });
    onFinish(assembly.clean);
    for (const warning of assembly.warnings) warn(`Warning: ${warning}`);
    return runPlan({
      plan,
      repoRoot,
      tempFolder,
      executionsFolder,
      adapters: assembly.adapters,
      reviewer: assembly.reviewer,
      base: args.values.base,
      ignoreLimit: args.values["ignore-limit"],
      budget: budgetOfPolicy(budgetFromOptions(args.values), policy),
      maxConcurrent,
      signal,
      warn,
    });
  });
}

await main();
