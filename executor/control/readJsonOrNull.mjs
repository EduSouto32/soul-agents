// Reads a JSON object that may not exist yet in the execution folder.
import { readFile } from "node:fs/promises";
import { ExecutionError } from "../execution/executionError.mjs";

/** @param {string} filePath @returns {Promise<object | null>} null when the file does not exist @throws {ExecutionError} broken file */
export async function readJsonOrNull(filePath) {
  let text;
  try {
    text = await readFile(filePath, "utf8");
  } catch (error) {
    if (error.code === "ENOENT") return null;
    throw error;
  }
  try {
    const value = JSON.parse(text);
    if (value !== null && typeof value === "object" && !Array.isArray(value)) return value;
  } catch (error) {
    throw new ExecutionError(`${filePath}: invalid JSON (${error.message})`, { cause: error });
  }
  throw new ExecutionError(`${filePath}: expected an object`);
}
