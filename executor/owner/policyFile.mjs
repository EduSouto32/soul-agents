// The limits every run of this machine starts with, unless the command gives its own: <ownerFolder>/policy.json.
import path from "node:path";
import { validateBudget } from "../control/budgetFile.mjs";
import { validateMaxParallel } from "../control/maxParallelOption.mjs";
import { readJsonOrNull } from "../control/readJsonOrNull.mjs";
import { writeJsonAtomic } from "../execution/writeJsonAtomic.mjs";

const POLICY_FILE = "policy.json";

/** @typedef {{ maxCalls: number | null, maxCostUsd: number | null, maxParallel: number | null }} Policy */

const validatePolicy = ({ maxParallel = null, ...budget }) => ({ ...validateBudget(budget), maxParallel: validateMaxParallel(maxParallel) });

/** @param {string} folder @returns {Promise<Policy>} every limit open when nothing was saved */
export const readPolicy = async (folder) => validatePolicy((await readJsonOrNull(path.join(folder, POLICY_FILE))) ?? {});

/** @param {string} folder @param {Partial<Policy>} policy */
export const writePolicy = async (folder, policy) => writeJsonAtomic(folder, POLICY_FILE, "policy", validatePolicy(policy));
