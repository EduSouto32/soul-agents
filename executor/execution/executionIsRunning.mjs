// Says whether a live process holds the execution's lock. Only reads: it never takes nor cleans the lock.
import { readFile } from "node:fs/promises";
import path from "node:path";
import { LOCK_FILE, processIsAlive, readOwner } from "./lockExecution.mjs";

/** @param {string} executionFolder @param {{ processAlive?: (pid: number) => boolean }} [options] */
export async function executionIsRunning(executionFolder, { processAlive = processIsAlive } = {}) {
  let text;
  try {
    text = await readFile(path.join(executionFolder, LOCK_FILE), "utf8");
  } catch (error) {
    if (error.code === "ENOENT") return false;
    throw error;
  }
  const owner = readOwner(text);
  return owner === null || processAlive(owner.pid); // an unreadable lock may be one being written right now
}
