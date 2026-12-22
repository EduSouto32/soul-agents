// Runs a plan part on Codex (OpenAI): builds the prompt and the arguments, runs and reads the answer.
// Its commands get a temporary folder of their own: the sandbox lets them write in the system's one, where other parts keep files.
import { mkdtemp, realpath, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";
import { readCodexUsage } from "../../usage/readCodexUsage.mjs";
import { attachUnrequestedFiles } from "../shared/attachUnrequestedFiles.mjs";
import { buildPrompt } from "../shared/buildPrompt.mjs";
import { readFolderStatus } from "../shared/readFolderStatus.mjs";
import { RESPONSE_SCHEMA } from "../shared/responseSchema.mjs";
import { roleMode } from "../shared/roleMode.mjs";
import { runProcess } from "../shared/runProcess.mjs";
import { READ_TIMEOUT_MS, WRITE_TIMEOUT_MS } from "../shared/timeouts.mjs";
import { unrequestedFiles } from "../shared/unrequestedFiles.mjs";
import { validateRecordOutsideFolder } from "../shared/validateRecordOutsideFolder.mjs";
import { buildArguments } from "./buildArguments.mjs";
import { parseOutput } from "./parseOutput.mjs";
import { PINNED_NOTICE } from "./pinnedNotice.mjs";

// On Windows an antivirus or indexer may hold the folder for a moment: it tries again before giving up.
const REMOVAL_OPTIONS = Object.freeze({ recursive: true, force: true, maxRetries: 5, retryDelay: 100 });

/**
 * @param {{ role: string, task: string, done: string, startPaths?: string[], files?: string[] }} part
 * @param {{
 *   folder: string, logFile: string, timeoutMs?: number, command?: string, signal?: AbortSignal, baseEnv?: NodeJS.ProcessEnv,
 *   processRunner?: typeof runProcess, onUsage?: (usage: import("../../usage/tokens.mjs").Usage | null) => void, readStatus?: (folder: string) => Promise<string>
 * }} options folder is where Codex works; logFile stays outside it (the schema goes next to it, in <logFile>.schema.json)
 * @returns {Promise<{ mode: string, status: string, summary: string, pending: string, logFile: string, unrequestedFiles: string[] }>}
 * @throws {import("../shared/adapterErrors.mjs").AdapterError}
 */
export async function runOnCodex(part, {
  folder, logFile, timeoutMs, command = "codex", signal, baseEnv = process.env,
  processRunner = runProcess, onUsage, readStatus = readFolderStatus,
}) {
  const mode = roleMode(part.role);
  const deadline = timeoutMs ?? (mode === "read" ? READ_TIMEOUT_MS : WRITE_TIMEOUT_MS);
  validateRecordOutsideFolder(logFile, folder, "codex");
  const schemaFile = `${logFile}.schema.json`;
  await writeFile(schemaFile, JSON.stringify(RESPONSE_SCHEMA));
  const statusBefore = mode === "read" ? await readStatus(folder) : null;

  // The full path: on Windows tmpdir() may come in the short form (NAME~1), and the sandbox refuses to run with it.
  const temporary = await mkdtemp(path.join(await realpath(tmpdir()), "soul-agents-codex-"));
  let output;
  try {
    output = await processRunner({
      command, args: buildArguments({ mode, folder, schemaFile }), input: buildPrompt(part, mode, PINNED_NOTICE),
      cwd: folder, timeoutMs: deadline, logFile, signal, env: { ...baseEnv, TEMP: temporary, TMP: temporary, TMPDIR: temporary },
    });
  } finally {
    await rm(temporary, REMOVAL_OPTIONS);
  }
  onUsage?.(readCodexUsage(output.stdout));

  const changed = async () => (mode === "read" ? unrequestedFiles(statusBefore, await readStatus(folder)) : []);
  let response;
  try {
    response = parseOutput(output, { logFile, timeoutMs: deadline });
  } catch (error) {
    await attachUnrequestedFiles(error, changed);
    throw error;
  }
  return { mode, ...response, logFile, unrequestedFiles: await changed() };
}
