// The words that alma answers by itself.
import { addCommand } from "./addCommand.mjs";
import { budgetCommand } from "./budgetCommand.mjs";
import { cleanCommand } from "./cleanCommand.mjs";
import { doctorCommand } from "./doctorCommand.mjs";
import { dryRunCommand } from "./dryRunCommand.mjs";
import { editorCommand } from "./editorCommand.mjs";
import { freeformCommand } from "./freeformCommand.mjs";
import { listCommand } from "./listCommand.mjs";
import { markCommand } from "./markCommand.mjs";
import { modeCommand } from "./modeCommand.mjs";
import { modelsCommand } from "./modelsCommand.mjs";
import { noteCommand } from "./noteCommand.mjs";
import { playbookCommand } from "./playbookCommand.mjs";
import { policyCommand } from "./policyCommand.mjs";
import { reportCommand } from "./reportCommand.mjs";
import { scaffoldCommand } from "./scaffoldCommand.mjs";
import { skipCommand } from "./skipCommand.mjs";
import { spendCommand } from "./spendCommand.mjs";
import { startCommand } from "./startCommand.mjs";
import { statusCommand } from "./statusCommand.mjs";
import { stopCommand } from "./stopCommand.mjs";
import { switchCommand } from "./switchCommand.mjs";
import { useCommand } from "./useCommand.mjs";
import { waitCommand } from "./waitCommand.mjs";
import { watchCommand } from "./watchCommand.mjs";

/**
 * @typedef {{
 *   usage: string, summary: string, options?: import("node:util").ParseArgsConfig["options"], positionals: [min: number, max: number],
 *   anywhere?: boolean,
 *   run: (context: { positionals: string[], values: Record<string, any>, folder: string, ownerFolder: string, repoRoot: string, executionsFolder: string, now: () => Date, print: (line: string) => void }) => Promise<string>
 * }} Command run returns the text to print; print is for what has to show before it ends; anywhere: it also works outside a repository, without repoRoot and executionsFolder
 */
/** @type {Readonly<Record<string, Command>>} */
export const COMMANDS = Object.freeze({
  start: startCommand, status: statusCommand, report: reportCommand, list: listCommand, use: useCommand, wait: waitCommand, watch: watchCommand, spend: spendCommand,
  budget: budgetCommand, stop: stopCommand, note: noteCommand, mark: markCommand, clean: cleanCommand,
  playbook: playbookCommand, scaffold: scaffoldCommand, "dry-run": dryRunCommand, editor: editorCommand,
  skip: skipCommand, add: addCommand, switch: switchCommand, freeform: freeformCommand,
  mode: modeCommand, policy: policyCommand, models: modelsCommand, doctor: doctorCommand,
});

/** Other words for the same commands. */
export const ALIASES = Object.freeze({ setup: "doctor", probe: "doctor", playbooks: "playbook" });
