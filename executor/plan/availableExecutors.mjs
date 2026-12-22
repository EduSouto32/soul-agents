// The executors a plan can count on: all of the roles', and OpenCode only where it is installed. Pure function.
import { ROLES } from "./roles.mjs";

/** @param {{ opencode: boolean }} installed @returns {string[]} */
export const availableExecutors = ({ opencode }) =>
  [...new Set(Object.values(ROLES).flatMap(({ executor, backup }) => [executor, backup]))].filter((name) => name !== null && (name !== "opencode" || opencode));
