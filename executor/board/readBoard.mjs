// Reads an execution's folder into its board.
import { readRecord } from "../execution/readRecord.mjs";
import { readStoredPlan } from "../execution/readStoredPlan.mjs";
import { readReport } from "../report/readReport.mjs";
import { executionBoard } from "./executionBoard.mjs";

/** @param {string} executionFolder @returns {Promise<import("./previewBoard.mjs").Board>} */
export async function readBoard(executionFolder) {
  const [report, stored] = await Promise.all([readReport(executionFolder), readRecord(executionFolder).then((record) => readStoredPlan(executionFolder, record))]);
  return executionBoard({ ...stored, report });
}
