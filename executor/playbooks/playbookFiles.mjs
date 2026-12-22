// The playbooks of soul-agents plus the owner's (<ownerFolder>/playbooks.json), which win when the id is the same.
import { copyFile, readFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { readJsonOrNull } from "../control/readJsonOrNull.mjs";
import { writeJsonAtomic } from "../execution/writeJsonAtomic.mjs";
import { PlaybookError } from "./playbookError.mjs";
import { playbookErrors } from "./validatePlaybooks.mjs";

const BUNDLED = fileURLToPath(new URL("./playbooks.json", import.meta.url));
const OWN_FILE = "playbooks.json";
const PREVIOUS_FILE = "playbooks.previous.json";

/** @returns {Promise<{ bundled: Record<string, import("./validatePlaybooks.mjs").Playbook>, own: Record<string, import("./validatePlaybooks.mjs").Playbook> }>} */
export async function readPlaybookSets(folder) {
  const [bundled, own] = await Promise.all([readSet(BUNDLED), readSet(path.join(folder, OWN_FILE))]);
  return { bundled, own };
}

/** @param {string} folder the owner's folder @returns {Promise<Record<string, import("./validatePlaybooks.mjs").Playbook>>} by id */
export async function readPlaybooks(folder) {
  const { bundled, own } = await readPlaybookSets(folder);
  return { ...bundled, ...own };
}

/** @throws {PlaybookError} it does not exist */
export function findPlaybook(playbooks, id) {
  if (!Object.hasOwn(playbooks, id)) throw new PlaybookError(`playbook ${JSON.stringify(id)} does not exist; use ${Object.keys(playbooks).join(", ")}`);
  return playbooks[id];
}

/** Replaces the owner's playbooks with the ones in `file`; the ones that were there stay in playbooks.previous.json. */
export async function installPlaybooks(folder, file) {
  let data;
  try {
    data = JSON.parse((await readFile(file, "utf8")).replace(/^\uFEFF/, ""));
  } catch (error) {
    throw new PlaybookError(`${file}: could not read (${error.message})`, { cause: error });
  }
  refuseInvalid(data, file);
  const destination = path.join(folder, OWN_FILE);
  try {
    await copyFile(destination, path.join(folder, PREVIOUS_FILE));
  } catch (error) {
    if (error.code !== "ENOENT") throw error; // nothing installed before
  }
  await writeJsonAtomic(folder, OWN_FILE, "playbooks", data);
  return Object.keys(data.playbooks);
}

async function readSet(file) {
  const data = await readJsonOrNull(file);
  if (data === null) return {};
  refuseInvalid(data, file);
  return data.playbooks;
}

function refuseInvalid(data, file) {
  const errors = playbookErrors(data);
  if (errors.length > 0) throw new PlaybookError(`${file} is not valid:\n${errors.map((error) => `- ${error}`).join("\n")}`);
}
