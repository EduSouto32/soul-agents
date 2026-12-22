// Builds the adapters a plan needs: Gemini through agy, the implementer and the tester through Claude, the reviewer,
// and the backups of each role (OpenCode, Codex or the implementer). The main one is required; the backup is optional.
// It only prepares what the plan uses: a read-only plan on Gemini does not need CLAUDE.md or a valid Claude agent.
import path from "node:path";
import { fileURLToPath } from "node:url";
import { runOnAgy } from "./adapters/agy/runOnAgy.mjs";
import { createClaudeAdapter } from "./adapters/claude/createClaudeAdapter.mjs";
import { createClaudeReviewer } from "./adapters/claude/createClaudeReviewer.mjs";
import { ClaudeInvalidCheckError } from "./adapters/claude/claudeErrors.mjs";
import { codexIsReady } from "./adapters/codex/codexIsReady.mjs";
import { runOnCodex } from "./adapters/codex/runOnCodex.mjs";
import { OpencodeNotFoundError } from "./adapters/opencode/opencodeErrors.mjs";
import { findOpencode } from "./adapters/opencode/findOpencode.mjs";
import { runOnOpencode } from "./adapters/opencode/runOnOpencode.mjs";
import { readAgent } from "./agents/readAgent.mjs";
import { AdapterBuildError } from "./adapterBuildError.mjs";
import { ROLES } from "./plan/roles.mjs";
import { prepareClaudeStandard } from "./prepareClaudeStandard.mjs";

const SOUL_AGENTS_DIR = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const CLAUDE_EXECUTORS = Object.freeze(["implementer", "tester"]);
const NO_CLEANUP = async () => {};

async function loadAgent(agentsDir, name) {
  const result = await readAgent(path.join(agentsDir, `${name}.md`));
  if (!result.valid) throw new AdapterBuildError(`agent "${name}" is invalid:\n${result.errors.map((e) => `- ${e}`).join("\n")}`);
  return result.agent;
}

const backupUnavailableNotice = (executor, error) => `backup ${executor} unavailable: ${error.message}`;

/** Only what the owner fixes on the machine or in the plan leaves the backup out; the rest propagates. */
function backupFailureNotice(executor, error) {
  if (error instanceof AdapterBuildError || error instanceof ClaudeInvalidCheckError) return backupUnavailableNotice(executor, error);
  throw error;
}

/**
 * @param {{
 *   plan: { check: string, parts: { role: string, review?: boolean, executor?: string }[] },
 *   soulAgentsFolder?: string, tempFolder?: string, locate?: typeof findOpencode, codexReady?: typeof codexIsReady
 * }} input
 * @returns {Promise<{ adapters: Record<string, Function>, reviewer: Function | undefined, warnings: string[], clean: () => Promise<void> }>}
 *   warnings says why each backup was left out; clean removes the standard's temporary folder, call it at the end of the execution
 * @throws {AdapterBuildError} if a main executor or the reviewer cannot be assembled
 */
export async function buildAdapters({ plan, soulAgentsFolder = SOUL_AGENTS_DIR, tempFolder, locate = findOpencode, codexReady = codexIsReady }) {
  const mainExecutors = new Set(plan.parts.map((part) => part.executor ?? ROLES[part.role].executor));
  // A part whose executor the plan chose does not switch.
  const backups = new Set(plan.parts.filter((part) => !part.executor).flatMap((part) => ROLES[part.role].backups).filter((backup) => !mainExecutors.has(backup)));
  const withReview = plan.parts.some((part) => part.review === true);
  const adapters = mainExecutors.has("gemini") ? { gemini: runOnAgy } : {};
  const warnings = [];
  // Codex always has another backup beside it: without it nothing is lost, and `doctor` is who says it is missing.
  const optional = [
    { name: "opencode", run: runOnOpencode, isReady: locate, announced: true, error: new OpencodeNotFoundError() },
    { name: "codex", run: runOnCodex, isReady: codexReady, announced: false, error: new AdapterBuildError("codex is not installed or not logged in (codex login)") },
  ];
  for (const { name, run, isReady, announced, error } of optional) {
    if (!mainExecutors.has(name) && !backups.has(name)) continue;
    if (await isReady()) adapters[name] = run;
    else if (mainExecutors.has(name)) throw new AdapterBuildError(`the plan chose ${name}: ${error.message}`, { cause: error });
    else if (announced) warnings.push(backupUnavailableNotice(name, error));
  }
  const withoutClaude = { adapters, reviewer: undefined, warnings, clean: NO_CLEANUP };

  const claudeMainExecutors = CLAUDE_EXECUTORS.filter((name) => mainExecutors.has(name));
  const required = [...claudeMainExecutors, ...(withReview ? ["reviewer"] : [])];
  const agentsDir = path.join(soulAgentsFolder, "agents");
  const agents = {};
  for (const name of required) agents[name] = await loadAgent(agentsDir, name);
  if (backups.has("implementer")) {
    try {
      agents.implementer = await loadAgent(agentsDir, "implementer");
    } catch (error) {
      warnings.push(backupFailureNotice("implementer", error));
    }
  }
  if (Object.keys(agents).length === 0) return withoutClaude;

  let standard;
  try {
    standard = await prepareClaudeStandard({ soulAgentsFolder, tempFolder });
  } catch (error) {
    if (required.length > 0) throw error;
    warnings.push(backupFailureNotice("implementer", error));
    return withoutClaude;
  }
  const create = (name) => createClaudeAdapter({ agent: agents[name], check: plan.check, standardPath: standard.filePath });
  try {
    for (const name of claudeMainExecutors) adapters[name] = create(name);
    if (backups.has("implementer") && agents.implementer) {
      try {
        adapters.implementer = create("implementer");
      } catch (error) {
        warnings.push(backupFailureNotice("implementer", error));
      }
    }
    // Only the backup asked for the standard and it did not assemble: nobody else will read the temporary folder.
    if (required.length === 0 && !adapters.implementer) {
      await standard.remove();
      return withoutClaude;
    }
    const reviewer = withReview ? createClaudeReviewer({ agent: agents.reviewer, standardPath: standard.filePath }) : undefined;
    return { adapters, reviewer, warnings, clean: standard.remove };
  } catch (error) {
    await standard.remove();
    if (error instanceof ClaudeInvalidCheckError) throw new AdapterBuildError(error.message, { cause: error });
    throw error;
  }
}
