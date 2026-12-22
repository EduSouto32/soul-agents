// The list of commands. Pure.
import { COMMANDS } from "./commands.mjs";
import { SCRIPTS } from "./scripts.mjs";

export function helpText() {
  const entries = Object.values({ ...COMMANDS, ...SCRIPTS });
  return ["Usage: node executor/alma.mjs <command>", "", ...entries.flatMap(({ usage, summary }) => [`  ${usage}`, `      ${summary}`]), "", "Without an execution, a command acts on the one chosen with use, or on the most recent."].join("\n");
}
