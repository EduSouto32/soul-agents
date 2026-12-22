// What the orchestrator reads while a mode is on. Pure function.
import { CAREFUL, GOALS } from "./modes.mjs";

/** @param {import("./modes.mjs").Mode} mode */
export function modeReminder(mode) {
  return [
    `Alma mode: ${mode.goal}${mode.careful ? ", careful" : ""}. The owner turned it on, so it outranks the line of CLAUDE.md that keeps the agents off.`,
    GOALS[mode.goal],
    ...(mode.careful ? [CAREFUL] : []),
    ...(mode.rules.length > 0 ? [`The owner's rules: ${mode.rules.join("; ")}.`] : []),
    "Check `usage` before starting agents, and stop at the limit. Promoting, approving and deleting still need the owner's OK. Commands: the alma skill; `mode off` turns this off.",
  ].join("\n");
}
