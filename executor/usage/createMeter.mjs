// Measures an execution: writes every call to an AI in the record (who, for which part, how long, how much) and says whether a
// new part still fits the budget. A part that started always finishes, review included, so the limit can be passed by what was running.
import { budgetReason } from "../control/budgetReason.mjs";

const stepOf = (request) => {
  if (request.mode) return request.mode === "re-review" ? "re-review" : "review";
  return request.fix ? "fix" : "work";
};

/**
 * @typedef {{ part: string, attempt: number, executor: string, step: "work" | "review" | "fix" | "re-review", start: string, end: string, usage: import("./tokens.mjs").Usage | null }} Call
 * @param {{
 *   writer: ReturnType<typeof import("../execution/recordWriter.mjs").createRecordWriter>, now: () => Date,
 *   readBudget: () => Promise<import("../control/budgetFile.mjs").Budget | null>, warn: (line: string) => void
 * }} data
 */
export function createMeter({ writer, now, readBudget, warn }) {
  const startedWithoutCall = new Set(); // each one will make at least one call: it already counts against the limit

  async function writeCall(call) {
    try {
      await writer.addCall(call);
    } catch (error) {
      warn(`Warning: the usage of ${call.part} (${call.step}) could not be recorded: ${error.message}`);
    }
  }

  return {
    /** Reserves room for the part. @returns {Promise<string | null>} why it does not fit, or null when it may start */
    async startPart(part) {
      const budget = await readBudget();
      const reason = budgetReason(budget, writer.record().calls ?? [], startedWithoutCall.size);
      if (reason === null) startedWithoutCall.add(part);
      return reason;
    },
    endPart: (part) => startedWithoutCall.delete(part),
    /** The same adapter or reviewer, with each call written to the record, whether it worked or not. */
    measure(run, { part, attempt, executor }) {
      return async (request, options) => {
        const start = now().toISOString();
        let usage = null;
        try {
          return await run(request, { ...options, onUsage: (reported) => { usage = reported; } });
        } finally {
          await writeCall({ part, attempt, executor, step: stepOf(request), start, end: now().toISOString(), usage });
          startedWithoutCall.delete(part);
        }
      };
    },
  };
}
