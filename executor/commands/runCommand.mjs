// Reads the arguments of one of alma's own commands and runs it in `folder`.
import { parseArgs } from "node:util";
import { executionsFolder } from "../execution/executionsFolder.mjs";
import { openRepository } from "../openRepository.mjs";
import { ownerFolder } from "../owner/ownerFolder.mjs";
import { CommandError } from "./commandError.mjs";

/** @param {import("./commands.mjs").Command} command @param {string[]} args @returns {Promise<string>} the text to print */
export async function runCommand(command, args, { folder = process.cwd(), now = () => new Date(), print = console.log } = {}) {
  const { positionals, values } = parse(command, args);
  const context = { positionals, values, folder, ownerFolder: ownerFolder(), now, print };
  if (command.anywhere) return command.run(context);
  const { repoRoot } = await openRepository(folder);
  return command.run({ ...context, repoRoot, executionsFolder: executionsFolder(repoRoot) });
}

function parse({ usage, options = {}, positionals: [min, max] }, args) {
  let parsed;
  try {
    parsed = parseArgs({ args, options, allowPositionals: true });
  } catch (error) {
    throw new CommandError(`${error.message}\nUsage: ${usage}`, { cause: error });
  }
  if (parsed.positionals.length < min || parsed.positionals.length > max) throw new CommandError(`Usage: ${usage}`);
  return parsed;
}
