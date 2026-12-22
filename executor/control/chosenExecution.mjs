// The execution the owner chose with `alma use`: <executionsFolder>/chosen.json. The choice holds until another execution starts,
// so it never hides a new one.
import path from "node:path";
import { writeJsonAtomic } from "../execution/writeJsonAtomic.mjs";
import { readJsonOrNull } from "./readJsonOrNull.mjs";

const CHOICE_FILE = "chosen.json";

/** @param {string} executionsFolder @param {{ id: string, latest: string }} choice latest: the most recent execution at this moment */
export const chooseExecution = (executionsFolder, choice) => writeJsonAtomic(executionsFolder, CHOICE_FILE, "choice", choice);

/**
 * @param {string} executionsFolder @param {string[]} ids the existing executions, the most recent first
 * @returns {Promise<string | null>} the execution the commands act on when none is named
 */
export async function currentExecution(executionsFolder, ids) {
  if (ids.length === 0) return null;
  const choice = await readJsonOrNull(path.join(executionsFolder, CHOICE_FILE));
  return choice && choice.latest === ids[0] && ids.includes(choice.id) ? choice.id : ids[0];
}
