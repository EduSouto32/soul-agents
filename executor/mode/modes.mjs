// How much the orchestrator may delegate without being asked each time. Off is the standard: a mode is always the owner's choice.

/** @type {Readonly<Record<string, string>>} the goal and what it tells the orchestrator */
export const GOALS = Object.freeze({
  passive: "Work as usual, without a playbook or a plan. Hand small bounded units (an exploration, a mechanical edit that has a check) to Gemini, OpenCode or Codex through call.mjs, and say so in one line. At most 2 at a time without asking. Look at `spend` now and then, and warn when it climbs.",
  save: "Spend as little as possible. Keep small work with you, and send each bounded unit to the lightest role that can do it. Give every run a budget.",
  balanced: "Delegate only when a playbook says it pays: choose one with `playbook`, and use the role each unit needs.",
  max: "Delegate every bounded unit by default, in parallel waves, with a review of everything that writes. Keep for yourself the decisions, the design and the integration. Before starting, say in one line who does each unit.",
  freestyle: "Work as usual, and do not start agents. When a cheaper or better route exists, say so in one line, at most once per answer.",
});
export const CAREFUL = "Careful: read before writing, use review: true on every part that writes, read each diff before promoting it, and ask before anything hard to undo.";

/** @typedef {{ goal: string, careful: boolean, rules: string[] }} Mode goal "off" turns it off in one project while it is on everywhere */
