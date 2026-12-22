// What standards/quota.mjs prints: the quota of each AI and the decision.
import { execFile } from "node:child_process";
import { fileURLToPath } from "node:url";
import { promisify } from "node:util";
import { ExecutionError } from "./executionError.mjs";

const run = promisify(execFile);
const TIMEOUT_MS = 60_000;
const QUOTA_SCRIPT = fileURLToPath(new URL("../../standards/quota.mjs", import.meta.url));

/** @returns {Promise<string>} @throws {ExecutionError} */
export async function readQuotaText() {
  try {
    return (await run(process.execPath, [QUOTA_SCRIPT], { encoding: "utf8", timeout: TIMEOUT_MS, windowsHide: true })).stdout;
  } catch (error) {
    throw new ExecutionError(`could not read the quota (standards/quota.mjs): ${error.message}`, { cause: error });
  }
}
