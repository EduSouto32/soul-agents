// The words that are another script of soul-agents, with the same arguments and exit code.
export const SCRIPTS = Object.freeze({
  validate: { file: "executor/validate.mjs", usage: "validate <plan.json>", summary: "Checks a plan before running it" },
  run: { file: "executor/run.mjs", usage: "run <plan.json> [--base <ref>] [--max-calls <n>] [--max-cost-usd <n>] [--max-parallel <n>] [--ignore-limit]", summary: "Runs a plan" },
  resume: { file: "executor/resume.mjs", usage: "resume <execution> [--redo <part>]... [--max-parallel <n>] [--ignore-limit]", summary: "Continues an execution that stopped" },
  approve: { file: "executor/approve.mjs", usage: "approve <execution> <part>", summary: "Accepts a part that waits for the owner" },
  promote: { file: "executor/promote.mjs", usage: "promote <execution> <branch> [--message <file>]", summary: "Takes the result to the branch" },
  usage: { file: "standards/quota.mjs", usage: "usage", summary: "How much of Claude's, Gemini's and Codex's quota is used" },
});
