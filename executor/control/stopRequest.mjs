// The owner's request to stop an execution that runs in another process: <executionFolder>/stop.json. A file, and not a signal,
// because on Windows a signal from another process kills the executor without letting it close the record.
import { access, rm } from "node:fs/promises";
import path from "node:path";
import { writeJsonAtomic } from "../execution/writeJsonAtomic.mjs";

export const STOP_FILE = "stop.json";
const POLL_MS = 1000;

export async function requestStop(executionFolder, instant) {
  await writeJsonAtomic(executionFolder, STOP_FILE, "stop request", { instant: instant.toISOString() });
}

export async function clearStop(executionFolder) {
  await rm(path.join(executionFolder, STOP_FILE), { force: true });
}

/**
 * Aborts `signal` when the request shows up.
 * @param {string} executionFolder @param {{ pollMs?: number }} [options]
 * @returns {{ signal: AbortSignal, close: () => void }}
 */
export function watchStop(executionFolder, { pollMs = POLL_MS } = {}) {
  const controller = new AbortController();
  const file = path.join(executionFolder, STOP_FILE);
  const timer = setInterval(() => {
    access(file).then(() => { clearInterval(timer); controller.abort(); }, () => {}); // no file: nobody asked to stop
  }, pollMs);
  timer.unref();
  return { signal: controller.signal, close: () => clearInterval(timer) };
}
