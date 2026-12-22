// The option that limits how many parts run at once, shared by run.mjs, resume.mjs and `alma policy`. Pure.
import { ExecutionError } from "../execution/executionError.mjs";

export const MAX_PARALLEL_OPTION = Object.freeze({ "max-parallel": { type: "string" } });
/** The most agents at a time that docs/orchestration.md allows. */
const LIMIT = 8;

/** @param {number | null} value @returns {number | null} @throws {ExecutionError} */
export function validateMaxParallel(value) {
  if (value !== null && !(Number.isInteger(value) && value >= 1 && value <= LIMIT)) throw new ExecutionError(`invalid number of parts at once: use a whole number from 1 to ${LIMIT}`);
  return value;
}

/** @param {Record<string, unknown>} values from parseArgs @returns {number | null} null when it was not given */
export const maxParallelFromOptions = (values) => validateMaxParallel(values["max-parallel"] === undefined ? null : Number(values["max-parallel"] || NaN));
