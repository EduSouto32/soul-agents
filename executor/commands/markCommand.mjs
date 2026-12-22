// alma mark <part> <used|partial|discarded> [--why <text>] [--in <execution>]
import { writeMark } from "../control/marksFile.mjs";
import { readRecord } from "../execution/readRecord.mjs";
import { CommandError } from "./commandError.mjs";
import { locateExecution } from "./locateExecution.mjs";

export const markCommand = {
  usage: "mark <part> <used|partial|discarded> [--why <text>] [--in <execution>]",
  summary: "Records whether the part's result was worth it",
  options: { why: { type: "string" }, in: { type: "string" } },
  positionals: [2, 2],
  run: async ({ positionals: [part, mark], values, executionsFolder, now }) => {
    const folder = await locateExecution(executionsFolder, values.in);
    const { id, parts } = await readRecord(folder);
    if (!parts.some((item) => item.id === part)) throw new CommandError(`part ${JSON.stringify(part)} is not in execution ${id}; its parts: ${parts.map((item) => item.id).join(", ")}`);
    await writeMark(folder, { part, mark, why: values.why ?? null, instant: now() });
    return `${part} of ${id} marked as ${mark}.`;
  },
};
