// The executions of the repository, one per line; * marks the one the commands act on. Pure function.
import { formatCost, plural } from "./formatSpend.mjs";

/** @param {{ id: string, error: string | null, report: ReturnType<typeof import("./buildReport.mjs").buildReport> | null }[]} executions @param {string | null} current */
export function renderList(executions, current) {
  if (executions.length === 0) return "No executions in this repository.";
  return executions.map(({ id, error, report }) => {
    const mark = id === current ? "*" : " ";
    if (error) return `${mark} ${id}  unreadable: ${error}`;
    const done = report.parts.filter((part) => part.state === "done").length;
    return `${mark} ${id}  ${report.promotion ? "promoted" : report.status}, ${done}/${report.parts.length} parts, ${plural(report.total.calls, "call")}, ${formatCost(report.total)}  ${report.objective}`;
  }).join("\n");
}
