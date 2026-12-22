// The welcome: what alma is, what is ready on this machine and what the owner can ask for. Pure function.

/** What the owner may want, and the commands that do it. */
const GOALS = Object.freeze([
  ["Split a task across the AIs", "tell me the task; you see the plan before anything runs"],
  ["See the ways to split work", "editor, playbook"],
  ["Follow or stop what is running", "status, watch, stop"],
  ["See what was done and what it cost", "report, spend, usage"],
  ["Set up the AIs, the limits and the modes", "doctor, models, policy, mode"],
]);
const GOAL_WIDTH = Math.max(...GOALS.map(([goal]) => goal.length));

/**
 * @param {{ checks: import("../doctor/checkTools.mjs").Check[], last: { objective: string, status: string } | null }} data
 *   last: the execution the commands act on in this repository, if there is one
 */
export function renderStart({ checks, last }) {
  const ready = checks.filter((check) => check.status === "ok").map((check) => check.name);
  const missing = checks.filter((check) => check.status === "missing").map(({ name, detail }) => `  ${name}: ${detail}`);
  return [
    "Alma splits a big task across your AI agents, checks what each one delivers and hands you one result.", "",
    `Ready: ${ready.join(", ") || "nothing yet"}`,
    ...(missing.length > 0 ? ["To fix before running:", ...missing] : []),
    ...(last ? [`Last execution here: ${last.objective} (${last.status}). Details: status`] : []), "",
    "What do you want to do?",
    ...GOALS.map(([goal, how], index) => `  ${index + 1}. ${goal.padEnd(GOAL_WIDTH)}  ${how}`), "",
    "Looking is free: only run and resume start agents. Every command: help",
  ].join("\n");
}
