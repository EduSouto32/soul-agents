// Builds the codex argument list (no shell; the prompt goes through stdin, so it has no size limit). Pure function.
// The sandbox is what holds it: reading writes nothing, and writing stays in the folder, outside .git and without network for its commands.
// On Windows codex refuses every command unless a sandbox is chosen; "unelevated" protects the same and needs no administrator.
// The owner's config.toml stays out: it brings MCP servers, a model and permissions of its own.
import { CODEX_EFFORT, CODEX_MODEL } from "./codexModel.mjs";

const SANDBOX = Object.freeze({ read: "read-only", implement: "workspace-write" });

/** @param {{ mode: "read" | "implement", folder: string, schemaFile: string }} input @returns {string[]} */
export function buildArguments({ mode, folder, schemaFile }) {
  if (!Object.hasOwn(SANDBOX, mode)) throw new Error(`unknown mode: ${mode}`);
  return [
    "exec",
    "--sandbox", SANDBOX[mode],
    "--model", CODEX_MODEL,
    "-c", `model_reasoning_effort="${CODEX_EFFORT[mode]}"`,
    "-c", 'approval_policy="never"',
    "-c", 'windows.sandbox="unelevated"',
    "-c", "sandbox_workspace_write.exclude_slash_tmp=true",
    "--ignore-user-config",
    "--disable", "hooks",
    "--no-subagents",
    "--ephemeral",
    "--json",
    "--output-schema", schemaFile,
    "--cd", folder,
    "-",
  ];
}
