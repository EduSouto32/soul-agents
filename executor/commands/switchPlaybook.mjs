// Writes in the journal which playbook the execution follows from now on. It changes the guide, never the parts: that is skip and add.
import path from "node:path";
import { appendJournal } from "../control/journalFile.mjs";
import { locateExecution } from "./locateExecution.mjs";

/** @param {{ values: { why?: string, in?: string }, executionsFolder: string, now: () => Date }} context @param {string | null} playbook null: freeform */
export async function switchPlaybook({ values, executionsFolder, now }, playbook) {
  const folder = await locateExecution(executionsFolder, values.in);
  const target = playbook ?? "freeform";
  await appendJournal(folder, { kind: "switch", text: `to ${target}: ${values.why ?? "no reason given"}`, instant: now(), playbook });
  return `${path.basename(folder)} now follows ${playbook ? `the playbook ${playbook}` : "no playbook"}. The parts did not change: use skip and add for that.`;
}
