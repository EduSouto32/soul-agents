// The board of an execution as it stands now. Pure function.
import { formatBudget, formatCost, formatDuration, plural } from "../report/formatSpend.mjs";
import { planFields } from "./previewBoard.mjs";

/**
 * @param {{ plan: import("../plan/validatePlan.mjs").Plan, waves: string[][], report: ReturnType<typeof import("../report/buildReport.mjs").buildReport> }} data
 * @returns {import("./previewBoard.mjs").Board}
 */
export function executionBoard({ plan, waves, report }) {
  const planned = new Map(plan.parts.map((part) => [part.id, part]));
  const recorded = new Map(report.parts.map((part) => [part.id, part]));
  const live = report.status === "running";
  const done = report.parts.filter((part) => part.state === "done").length;
  return {
    title: report.objective, situation: `${report.status}${report.reason ? `: ${report.reason}` : ""}`, live, warnings: [],
    facts: [["Parts done", `${done} of ${report.parts.length}`], ["Calls", String(report.total.calls)], ["Reported cost", formatCost(report.total)], ["Budget", formatBudget(report.budget, report.total)]],
    waves: waves.map((wave) => wave.map((id) => {
      const part = recorded.get(id);
      return {
        ...planFields(planned.get(id)), state: live && part.state === "running" ? activity(part, planned.get(id)) : part.state, who: part.executor ?? "not chosen yet", note: part.switchReason,
        spend: part.spend.calls > 0 ? [plural(part.spend.calls, "call"), formatDuration(part.spend.milliseconds), ...(part.spend.costUsd === null ? [] : [formatCost(part.spend)])].join(", ") : null,
        summary: part.summary, log: part.log,
      };
    })),
    final: { check: plan.check, state: finalState(report, live && done === report.parts.length) },
  };
}

/** A call is recorded when it ends, so the last one says what comes after it. */
function activity({ calls, attempts }, { review }) {
  const last = calls.filter((call) => call.attempt === attempts).at(-1)?.step;
  if (last === undefined) return "working";
  if (last === "work" || last === "fix") return review ? "checking and reviewing" : "checking";
  return "review done";
}

function finalState({ finalCheckGreen }, runningNow) {
  if (runningNow) return "working";
  if (finalCheckGreen === null) return "pending";
  return finalCheckGreen ? "done" : "failed";
}
