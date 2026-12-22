// The full report in Markdown. Pure function.
import { attentionItems } from "./attentionItems.mjs";
import { formatBudget, formatCost, formatDuration, formatTokens, plural } from "./formatSpend.mjs";

const cell = (text) => String(text).replaceAll("|", "\\|").replaceAll(/\s*\r?\n\s*/g, " ");
const row = (cells) => `| ${cells.map(cell).join(" | ")} |`;
const table = (headers, rows) => [row(headers), row(headers.map(() => "---")), ...rows.map(row)];
const spendCells = (spend) => [spend.calls, formatDuration(spend.milliseconds), formatTokens(spend), formatCost(spend)];

/** @param {ReturnType<typeof import("./buildReport.mjs").buildReport>} report */
export function renderReport(report) {
  const { total } = report;
  const done = report.parts.filter((part) => part.state === "done").length;
  const lines = [
    `# Execution ${report.id}`, "", report.objective, "",
    `- **Status:** ${report.status}${report.reason ? ` (${report.reason})` : ""}`,
    `- **Parts:** ${done} of ${report.parts.length} done`,
    `- **Started:** ${report.start}${report.end ? `, ended ${report.end}` : ""}`,
    `- **Final check:** ${report.finalCheckGreen === null ? "did not run" : report.finalCheckGreen ? "green" : "failed"}`,
    `- **Promoted:** ${report.promotion ? `to ${report.promotion.branch}` : "no"}`,
    `- **Playbook:** ${report.playbook ?? "none"}`,
    `- **Budget:** ${formatBudget(report.budget, total)}`,
    "", "## Parts", "",
    ...table(["Part", "Role", "Ran on", "State", "Attempts", "Calls", "AI time", "Tokens", "Cost", "Result"], report.parts.map((part) => [
      part.id, part.role, part.executor ?? "-", part.state, part.attempts, ...spendCells(part.spend), part.mark ?? "-",
    ])),
  ];
  if (report.measured) {
    lines.push("", "## Spend", "", ...table(["Where", "Calls", "AI time", "Tokens", "Cost"], [
      ...report.byExecutor.map(({ executor, spend }) => [executor, ...spendCells(spend)]),
      ["**total**", ...spendCells(total)],
      ["of it, redone (fixes and new attempts)", ...spendCells(report.redone)],
      ...report.byMark.map(({ mark, spend }) => [`of it, ${mark ?? "not marked"}`, ...spendCells(spend)]),
    ]));
    if (total.callsWithoutCost > 0) lines.push("", `Cost is what the CLI reported; ${plural(total.callsWithoutCost, "call")} reported none. "+" marks an incomplete sum. On a subscription it is a yardstick, not a bill.`);
  } else {
    lines.push("", "No call to an AI was recorded in this execution.");
  }
  const attention = attentionItems(report);
  if (attention.length > 0) lines.push("", "## Attention", "", ...attention.map((item) => `- ${item.replaceAll(/\s*\r?\n\s*/g, " ")}`));
  if (report.journal.length > 0) lines.push("", "## Decisions", "", ...report.journal.map((entry) => `- ${entry.instant} ${entry.kind}: ${entry.text.replaceAll(/\s*\r?\n\s*/g, " ")}`));
  return lines.join("\n");
}
