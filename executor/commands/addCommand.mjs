// alma add <parts.json> [--why <text>] [--in <execution>]: the file has one part, or a list of them, as in the plan
import { readFile } from "node:fs/promises";
import path from "node:path";
import { appendJournal } from "../control/journalFile.mjs";
import { addParts } from "../execution/changeStoredPlan.mjs";
import { CommandError } from "./commandError.mjs";
import { locateExecution } from "./locateExecution.mjs";

export const addCommand = {
  usage: "add <parts.json> [--why <text>] [--in <execution>]",
  summary: "Puts new parts in an execution that is stopped or finished, before promoting it",
  options: { why: { type: "string" }, in: { type: "string" } },
  positionals: [1, 1],
  run: async ({ positionals: [file], values, folder, executionsFolder, now }) => {
    const parts = await readParts(path.resolve(folder, file));
    const executionFolder = await locateExecution(executionsFolder, values.in);
    await addParts({ executionFolder, parts });
    const ids = parts.map((part) => part.id).join(", ");
    await appendJournal(executionFolder, { kind: "add", text: values.why ? `${ids}: ${values.why}` : ids, instant: now() });
    const id = path.basename(executionFolder);
    return `Added to ${id}: ${ids}. To run: resume ${id}`;
  },
};

async function readParts(file) {
  try {
    const parts = [JSON.parse((await readFile(file, "utf8")).replace(/^\uFEFF/, ""))].flat();
    if (parts.length > 0) return parts;
  } catch (error) {
    throw new CommandError(`${file}: could not read (${error.message})`, { cause: error });
  }
  throw new CommandError(`${file}: no parts in it`);
}
