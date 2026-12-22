// alma note <text> [--in <execution>]
import path from "node:path";
import { appendJournal } from "../control/journalFile.mjs";
import { locateExecution } from "./locateExecution.mjs";

export const noteCommand = {
  usage: "note <text> [--in <execution>]",
  summary: "Records a decision in the execution's report",
  options: { in: { type: "string" } },
  positionals: [1, 1],
  run: async ({ positionals: [text], values, executionsFolder, now }) => {
    const folder = await locateExecution(executionsFolder, values.in);
    await appendJournal(folder, { kind: "note", text, instant: now() });
    return `Noted in ${path.basename(folder)}.`;
  },
};
