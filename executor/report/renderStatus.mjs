// Where an execution stands, in a few lines, and what to do next. Pure function.
import { formatBudget, formatCost, plural } from "./formatSpend.mjs";

const NEXT_STEPS = Object.freeze({
  "stopped-by-quota": "wait for the quota and `resume`",
  "stopped-by-budget": "raise it with `budget`, then `resume`",
  interrupted: "`resume` to continue",
  "stopped without closing": "its process is gone; `resume` to continue",
});

/** @param {ReturnType<typeof import("./buildReport.mjs").buildReport>} report */
function nextStep(report) {
  if (report.status === "running") return null;
  if (report.status === "completed") return report.promotion ? null : "`promote` it to the delivery branch";
  if (report.parts.some((part) => part.state === "awaiting-review")) return "the owner decides: `approve` the part, or `resume --redo` it";
  return NEXT_STEPS[report.status] ?? "read the reason, fix the cause and `resume`";
}

/** @param {ReturnType<typeof import("./buildReport.mjs").buildReport>} report */
export function renderStatus(report) {
  const { total } = report;
  const next = nextStep(report);
  return [
    `${report.id}: ${report.status}${report.reason ? ` (${report.reason})` : ""}`,
    report.objective,
    ...(report.playbook ? [`Playbook: ${report.playbook}`] : []),
    ...report.parts.map((part) => `  ${part.state.padEnd(15)} ${part.id}${part.executor ? ` on ${part.executor}` : ""}${part.state !== "done" && part.summary ? `: ${part.summary.split(/\r?\n/)[0]}` : ""}`),
    `Spend: ${plural(total.calls, "call")}, cost ${formatCost(total)}. Budget: ${formatBudget(report.budget, total)}.`,
    ...(next ? [`Next: ${next}.`] : []),
  ].join("\n");
}
