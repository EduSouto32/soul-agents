// Where the owner's choices for this machine live, outside any repository: preferences, modes and own playbooks.
import { homedir } from "node:os";
import path from "node:path";

/** SOUL_AGENTS_HOME moves the folder (the tests use it). */
export const ownerFolder = (env = process.env, home = homedir()) => env.SOUL_AGENTS_HOME || path.join(home, ".soul-agents");
