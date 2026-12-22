// The model and the effort, always told to codex: without them it uses the owner's config.toml, which changes without soul-agents knowing.
export const CODEX_MODEL = "gpt-6-luna";
export const CODEX_EFFORT = Object.freeze({ read: "medium", implement: "high" });
