// What the owner did with each part's result: <executionFolder>/marks.json. Tells the spend that was worth it from the one thrown away.
import path from "node:path";
import { ExecutionError } from "../execution/executionError.mjs";
import { writeJsonAtomic } from "../execution/writeJsonAtomic.mjs";
import { readJsonOrNull } from "./readJsonOrNull.mjs";

export const MARKS_FILE = "marks.json";
export const MARKS = Object.freeze(["used", "partial", "discarded"]);

/** @returns {Promise<Record<string, { mark: string, why: string | null, instant: string }>>} by part id */
export async function readMarks(executionFolder) {
  return (await readJsonOrNull(path.join(executionFolder, MARKS_FILE))) ?? {};
}

/** @param {string} executionFolder @param {{ part: string, mark: string, why?: string | null, instant: Date }} data */
export async function writeMark(executionFolder, { part, mark, why = null, instant }) {
  if (!MARKS.includes(mark)) throw new ExecutionError(`invalid mark ${JSON.stringify(mark)}: use ${MARKS.join(", ")}`);
  const marks = await readMarks(executionFolder);
  await writeJsonAtomic(executionFolder, MARKS_FILE, "marks", { ...marks, [part]: { mark, why, instant: instant.toISOString() } });
}
