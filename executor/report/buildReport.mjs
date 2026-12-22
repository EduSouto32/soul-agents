// What an execution did and spent, per part, per executor and per mark. Pure function: the record and the owner's files come in read.
import { currentPlaybook } from "../control/currentPlaybook.mjs";
import { MARKS } from "../control/marksFile.mjs";
import { summarizeCalls } from "./summarizeCalls.mjs";

/**
 * @param {{
 *   record: import("../execution/executionRecord.mjs").ExecutionRecord, running: boolean,
 *   budget: import("../control/budgetFile.mjs").Budget | null, marks: Awaited<ReturnType<typeof import("../control/marksFile.mjs").readMarks>>,
 *   journal: import("../control/journalFile.mjs").JournalEntry[]
 * }} data
 */
export function buildReport({ record, running, budget, marks, journal }) {
  const measured = Array.isArray(record.calls);
  const calls = record.calls ?? [];
  const markOf = (part) => marks[part]?.mark ?? null;
  const spendWhere = (keep) => summarizeCalls(calls.filter(keep));
  return {
    id: record.id,
    objective: record.objective,
    status: running ? "running" : (record.status ?? "stopped without closing"),
    reason: record.reason ?? null,
    start: record.start,
    end: running ? null : (record.end ?? null),
    integration: record.integration?.branch ?? null,
    promotion: record.promotion ?? null,
    finalCheckGreen: record.finalCheck?.green ?? null,
    playbook: currentPlaybook(record, journal),
    journal,
    notes: record.notes ?? [],
    budget,
    measured, // false: an execution from before the measurement, or one that has not called any AI yet
    parts: record.parts.map((part) => ({
      id: part.id, role: part.role, state: part.state, attempts: part.attempts ?? 0, executor: part.executor ?? null,
      switchReason: part.switchReason ?? null, summary: part.summary ?? null, log: part.log ?? null,
      mark: markOf(part.id), markReason: marks[part.id]?.why ?? null, spend: spendWhere((call) => call.part === part.id),
      calls: calls.filter((call) => call.part === part.id),
    })),
    skipped: [...new Set(calls.map((call) => call.part))].filter((id) => !record.parts.some((part) => part.id === id)),
    byExecutor: [...new Set(calls.map((call) => call.executor))].map((executor) => ({ executor, spend: spendWhere((call) => call.executor === executor) })),
    byMark: [...MARKS, null].map((mark) => ({ mark, spend: spendWhere((call) => markOf(call.part) === mark) })).filter(({ spend }) => spend.calls > 0),
    redone: spendWhere((call) => call.step === "fix" || call.step === "re-review" || call.attempt > 1),
    total: summarizeCalls(calls),
  };
}
