// alma policy [--max-calls <n>] [--max-cost-usd <n>] [--max-parallel <n>] [--clear]
import { BUDGET_OPTIONS, budgetFromOptions } from "../control/budgetOptions.mjs";
import { MAX_PARALLEL_OPTION, maxParallelFromOptions } from "../control/maxParallelOption.mjs";
import { readPolicy, writePolicy } from "../owner/policyFile.mjs";
import { CommandError } from "./commandError.mjs";

const LABELS = Object.freeze({ maxCalls: "Calls per run", maxCostUsd: "Reported dollars per run", maxParallel: "Parts at once" });

export const policyCommand = {
  usage: "policy [--max-calls <n>] [--max-cost-usd <n>] [--max-parallel <n>] [--clear]",
  summary: "Shows or changes the limits every run on this machine starts with",
  options: { ...BUDGET_OPTIONS, ...MAX_PARALLEL_OPTION, clear: { type: "boolean", default: false } },
  positionals: [0, 0],
  anywhere: true,
  run: async ({ values, ownerFolder }) => {
    const changes = Object.entries({ ...budgetFromOptions(values), maxParallel: maxParallelFromOptions(values) }).filter(([, value]) => value !== null);
    if (values.clear && changes.length > 0) throw new CommandError("use --clear alone, without new limits");
    if (values.clear) await writePolicy(ownerFolder, {});
    else if (changes.length > 0) await writePolicy(ownerFolder, { ...(await readPolicy(ownerFolder)), ...Object.fromEntries(changes) });
    const policy = await readPolicy(ownerFolder);
    return Object.entries(LABELS).map(([field, label]) => `${label}: ${policy[field] ?? "no limit saved"}`).join("\n");
  },
};
