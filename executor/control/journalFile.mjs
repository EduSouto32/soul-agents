// What the owner and the orchestrator decided along an execution: <executionFolder>/journal.jsonl, one entry per line, only appended.
// It stays apart from the record because it is written while the execution runs, and the record has a single writer.
import { appendFile, readFile } from "node:fs/promises";
import path from "node:path";
import { ExecutionError } from "../execution/executionError.mjs";

const JOURNAL_FILE = "journal.jsonl";
export const NOTE_KINDS = Object.freeze(["note", "skip", "add", "switch"]);

/** @typedef {{ instant: string, kind: string, text: string, playbook?: string | null }} JournalEntry playbook only in a "switch"; null is freeform */

/** @param {string} executionFolder @param {{ kind: string, text: string, instant: Date, playbook?: string | null }} entry */
export async function appendJournal(executionFolder, { kind, text, instant, playbook }) {
  if (!NOTE_KINDS.includes(kind)) throw new ExecutionError(`invalid kind ${JSON.stringify(kind)}: use ${NOTE_KINDS.join(", ")}`);
  if (text.trim() === "") throw new ExecutionError("the note is empty");
  const entry = { instant: instant.toISOString(), kind, text: text.trim(), ...(playbook !== undefined && { playbook }) };
  await appendFile(path.join(executionFolder, JOURNAL_FILE), `${JSON.stringify(entry)}\n`);
}

/** @param {string} executionFolder @returns {Promise<JournalEntry[]>} */
export async function readJournal(executionFolder) {
  const file = path.join(executionFolder, JOURNAL_FILE);
  let text;
  try {
    text = await readFile(file, "utf8");
  } catch (error) {
    if (error.code === "ENOENT") return [];
    throw error;
  }
  return text.split("\n").filter(Boolean).map((line, index) => {
    try {
      return JSON.parse(line);
    } catch (error) {
      throw new ExecutionError(`${file}: line ${index + 1} is not valid JSON`, { cause: error });
    }
  });
}
