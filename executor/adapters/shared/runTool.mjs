// Runs a CLI only to ask about itself (version, login). A failure is an answer, never an exception.
import { execFile } from "node:child_process";

const TIMEOUT_MS = 15_000;

/** @returns {Promise<{ found: boolean, ok: boolean, stdout: string }>} */
export const runTool = (command, args) => new Promise((resolve) => {
  execFile(command, args, { encoding: "utf8", timeout: TIMEOUT_MS, windowsHide: true }, (error, stdout) => {
    resolve({ found: error?.code !== "ENOENT", ok: !error, stdout: stdout ?? "" });
  }).stdin?.end();
});
