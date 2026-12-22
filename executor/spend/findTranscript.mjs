// Finds the transcript of a Claude session of this folder: the one asked for, the one running now, or the most recent.
import { readdir, stat } from "node:fs/promises";
import { homedir } from "node:os";
import path from "node:path";
import { pathSlug } from "../../standards/pathSlug.mjs";
import { SpendError } from "./spendError.mjs";

const SESSION_ID = /^[A-Za-z0-9_-]+$/;

/**
 * @param {{ folder: string, session?: string, env?: NodeJS.ProcessEnv, home?: string }} data
 * @returns {Promise<string>} @throws {SpendError} no transcript
 */
export async function findTranscript({ folder, session, env = process.env, home = homedir() }) {
  const projectFolder = path.join(env.CLAUDE_CONFIG_DIR || path.join(home, ".claude"), "projects", pathSlug(folder));
  if (session !== undefined && !SESSION_ID.test(session)) throw new SpendError(`invalid session ${JSON.stringify(session)}: give the id, not a path`);
  const files = await transcriptsOf(projectFolder);
  const wanted = session ?? env.CLAUDE_CODE_SESSION_ID;
  const found = files.find((file) => path.basename(file.path, ".jsonl") === wanted);
  if (found) return found.path;
  if (session !== undefined) throw new SpendError(`session ${session} has no transcript in ${projectFolder}`);
  if (files.length === 0) throw new SpendError(`no Claude session of this folder in ${projectFolder}`);
  return files.reduce((latest, file) => (file.when > latest.when ? file : latest)).path;
}

async function transcriptsOf(projectFolder) {
  let names;
  try {
    names = await readdir(projectFolder);
  } catch (error) {
    if (error.code === "ENOENT") return [];
    throw error;
  }
  return Promise.all(names.filter((name) => name.endsWith(".jsonl")).map(async (name) => {
    const file = path.join(projectFolder, name);
    return { path: file, when: (await stat(file)).mtimeMs };
  }));
}
