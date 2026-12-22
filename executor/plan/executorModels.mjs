// Which model each executor runs on. The names of Claude's come from the agents' files, as when they run.
import path from "node:path";
import { fileURLToPath } from "node:url";
import { AGY_MODEL } from "../adapters/agy/agyModels.mjs";
import { CODEX_MODEL } from "../adapters/codex/codexModel.mjs";
import { PRIVATE_MODEL } from "../adapters/opencode/privateConfig.mjs";
import { claudeModel } from "../agents/forClaude.mjs";
import { readAgent } from "../agents/readAgent.mjs";
import { ROLES } from "./roles.mjs";

const AGENTS = fileURLToPath(new URL("../../agents/", import.meta.url));

async function claudeModelOf(name) {
  const { valid, agent, errors } = await readAgent(path.join(AGENTS, `${name}.md`));
  if (!valid) throw new Error(errors.join("; "));
  return claudeModel(agent);
}

/** @returns {Promise<(executor: string, role?: string) => string>} role: Gemini reads and writes on different models */
export async function readExecutorModels() {
  const names = ["implementer", "tester", "reviewer"];
  const claude = Object.fromEntries(await Promise.all(names.map(async (name) => [name, await claudeModelOf(name)])));
  return (executor, role) => {
    if (executor === "gemini") return ROLES[role].writes ? AGY_MODEL.implement : AGY_MODEL.read;
    if (executor === "codex") return CODEX_MODEL;
    return executor === "opencode" ? PRIVATE_MODEL : claude[executor];
  };
}
