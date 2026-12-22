#!/usr/bin/env node
// node executor/alma.mjs <command> [...]: one entry for everything the executor does (`help` lists the commands).
// Exit: 0 done, 1 unexpected failure, 2 wrong usage or refusal. The words in scripts.mjs keep the exit code of their script.
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import { CommandError } from "./commands/commandError.mjs";
import { ALIASES, COMMANDS } from "./commands/commands.mjs";
import { helpText } from "./commands/helpText.mjs";
import { runCommand } from "./commands/runCommand.mjs";
import { SCRIPTS } from "./commands/scripts.mjs";
import { ExecutionError } from "./execution/executionError.mjs";
import { RepositoryError } from "./repositoryError.mjs";
import { PlaybookError } from "./playbooks/playbookError.mjs";
import { SpendError } from "./spend/spendError.mjs";

const FAILURE_CODE = 1;
const REFUSAL_CODE = 2;
const REFUSALS = [CommandError, ExecutionError, PlaybookError, RepositoryError, SpendError];

function runScript({ file }, args) {
  const { status, error } = spawnSync(process.execPath, [fileURLToPath(new URL(`../${file}`, import.meta.url)), ...args], { stdio: "inherit" });
  if (error) throw error;
  return status ?? FAILURE_CODE; // null: a signal ended it
}

async function main([typed = "status", ...args]) {
  const word = Object.hasOwn(ALIASES, typed) ? ALIASES[typed] : typed;
  if (["help", "--help", "-h"].includes(word)) return console.log(helpText());
  if (Object.hasOwn(SCRIPTS, word)) {
    process.exitCode = runScript(SCRIPTS[word], args);
    return;
  }
  if (!Object.hasOwn(COMMANDS, word)) throw new CommandError(`unknown command ${JSON.stringify(word)}\n\n${helpText()}`);
  console.log(await runCommand(COMMANDS[word], args));
}

try {
  await main(process.argv.slice(2));
} catch (error) {
  console.error(error.message);
  process.exitCode = REFUSALS.some((type) => error instanceof type) ? REFUSAL_CODE : FAILURE_CODE;
}
