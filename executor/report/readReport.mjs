// Reads everything the report of an execution needs from its folder.
import { readBudget } from "../control/budgetFile.mjs";
import { readJournal } from "../control/journalFile.mjs";
import { readMarks } from "../control/marksFile.mjs";
import { executionIsRunning } from "../execution/executionIsRunning.mjs";
import { readRecord } from "../execution/readRecord.mjs";
import { buildReport } from "./buildReport.mjs";

export async function readReport(executionFolder) {
  // The lock first: an execution that closes in between shows its final record, never "stopped without closing".
  const running = await executionIsRunning(executionFolder);
  const [record, budget, marks, journal] = await Promise.all([readRecord(executionFolder), readBudget(executionFolder), readMarks(executionFolder), readJournal(executionFolder)]);
  return buildReport({ record, running, budget, marks, journal });
}
