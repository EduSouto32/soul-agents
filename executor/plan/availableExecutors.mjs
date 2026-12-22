// The executors a plan can count on: all of the roles', and OpenCode and Codex only where they are ready. Pure function.
import { ROLES } from "./roles.mjs";

/** @param {{ opencode: boolean, codex: boolean }} ready @returns {string[]} */
export const availableExecutors = (ready) =>
  [...new Set(Object.values(ROLES).flatMap(({ executor, backups }) => [executor, ...backups]))].filter((name) => ready[name] ?? true);
