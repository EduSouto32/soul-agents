// The reminder for a session that opens in a folder, read by the hook that runs at the start of every session.
import { ownerFolder } from "../owner/ownerFolder.mjs";
import { mainRepositoryOf } from "../../standards/repositoryKey.mjs";
import { effectiveMode } from "./changeMode.mjs";
import { readModes } from "./modeFile.mjs";
import { modeReminder } from "./modeReminder.mjs";

/** @param {{ folder?: string, home?: string }} [where] @returns {Promise<string | null>} null while no mode is on */
export async function currentReminder({ folder = process.cwd(), home = ownerFolder() } = {}) {
  const modes = await readModes(home);
  if (!modes.everywhere && Object.keys(modes.projects).length === 0) return null; // the usual case does not ask git
  const mode = effectiveMode(modes, mainRepositoryOf(folder)?.filePath ?? null);
  return mode && modeReminder(mode);
}
