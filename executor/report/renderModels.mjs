// The model of each role and the list prices, with how old they are. Pure function.
const DAY_MS = 86_400_000;
const OLD_AFTER_DAYS = 60;

/** @param {{ roles: typeof import("../plan/roles.mjs").ROLES, modelOf: (executor: string, role?: string) => string, prices: { asOf: string, source: string, models: Record<string, { input: number, output: number }> }, now: Date }} data */
export function renderModels({ roles, modelOf, prices, now }) {
  const days = Math.floor((now - Date.parse(prices.asOf)) / DAY_MS);
  const who = (executor, role) => `${executor} on ${modelOf(executor, role)}`;
  return [
    ...Object.entries(roles).map(([role, { executor, backups }]) => `${role}: ${who(executor, role)}${backups.length > 0 ? `; then ${backups.map((backup) => who(backup, role)).join(", ")}` : ""}`),
    `review: ${who("reviewer")}`,
    "", "Claude list prices, USD per 1M tokens (input / output):",
    ...Object.entries(prices.models).map(([model, { input, output }]) => `  ${model}: ${input} / ${output}`),
    `Checked on ${prices.asOf}${days > OLD_AFTER_DAYS ? `, ${days} days ago: check them again at ${prices.source}` : ""}.`,
  ].join("\n");
}
