// The modes the owner turned on, for one repository or for all: <ownerFolder>/modes.json.
import path from "node:path";
import { readJsonOrNull } from "../control/readJsonOrNull.mjs";
import { writeJsonAtomic } from "../execution/writeJsonAtomic.mjs";

const MODES_FILE = "modes.json";

/** @typedef {{ everywhere: import("./modes.mjs").Mode | null, projects: Record<string, import("./modes.mjs").Mode> }} Modes projects: by the main repository's path */

/** @returns {Promise<Modes>} */
export async function readModes(folder) {
  const stored = await readJsonOrNull(path.join(folder, MODES_FILE));
  return { everywhere: stored?.everywhere ?? null, projects: stored?.projects ?? {} };
}

/** @param {string} folder @param {Modes} modes */
export const writeModes = (folder, modes) => writeJsonAtomic(folder, MODES_FILE, "modes", modes);
