// alma scaffold <playbook> [--parts <n>] [--to <file>]
import { writeFile } from "node:fs/promises";
import path from "node:path";
import { findPlaybook, readPlaybooks } from "../playbooks/playbookFiles.mjs";
import { scaffoldPlan } from "../playbooks/scaffoldPlan.mjs";
import { CommandError } from "./commandError.mjs";

export const scaffoldCommand = {
  usage: "scaffold <playbook> [--parts <n>] [--to <file>]",
  summary: "Writes the first plan of a playbook, to fill in",
  options: { parts: { type: "string" }, to: { type: "string" } },
  positionals: [1, 1],
  anywhere: true,
  run: async ({ positionals: [id], values, folder, ownerFolder }) => {
    if (values.parts !== undefined && !/^[1-8]$/.test(values.parts)) throw new CommandError("--parts takes a number from 1 to 8");
    const playbook = findPlaybook(await readPlaybooks(ownerFolder), id);
    const text = JSON.stringify(scaffoldPlan(id, playbook, values.parts === undefined ? null : Number(values.parts)), null, 2);
    if (values.to === undefined) return text;
    const file = path.resolve(folder, values.to);
    try {
      await writeFile(file, `${text}\n`, { flag: "wx" });
    } catch (error) {
      throw new CommandError(error.code === "EEXIST" ? `${file} already exists` : `could not write ${file}: ${error.message}`, { cause: error });
    }
    return `Written to ${file}. Fill in the objective, the check, the tasks and the files, then: dry-run ${values.to}`;
  },
};
