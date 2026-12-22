// The executions of a repository, the most recent first. One that cannot be read shows up with its error instead of hiding the others.
import { readdir } from "node:fs/promises";
import path from "node:path";
import { ID_FORMAT } from "./executionIdFormat.mjs";
import { ExecutionError } from "./executionError.mjs";
import { readRecord } from "./readRecord.mjs";

/**
 * @param {string} executionsFolder
 * @returns {Promise<{ id: string, folder: string, record: import("./executionRecord.mjs").ExecutionRecord | null, error: string | null }[]>}
 */
export async function listExecutions(executionsFolder) {
  let entries;
  try {
    entries = await readdir(executionsFolder, { withFileTypes: true });
  } catch (error) {
    if (error.code === "ENOENT") return [];
    throw error;
  }
  const ids = entries.filter((entry) => entry.isDirectory() && ID_FORMAT.test(entry.name)).map((entry) => entry.name);
  // The id starts with the date and time, so its order is the order of time.
  return Promise.all(ids.sort().reverse().map(async (id) => {
    const folder = path.join(executionsFolder, id);
    try {
      return { id, folder, record: await readRecord(folder), error: null };
    } catch (error) {
      if (error instanceof ExecutionError) return { id, folder, record: null, error: error.message };
      throw error;
    }
  }));
}
