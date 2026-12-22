// The executors this machine has ready now.
import { codexIsReady } from "./adapters/codex/codexIsReady.mjs";
import { findOpencode } from "./adapters/opencode/findOpencode.mjs";
import { availableExecutors } from "./plan/availableExecutors.mjs";

/** @returns {Promise<string[]>} */
export const readyExecutors = async () => availableExecutors({ opencode: findOpencode() !== null, codex: await codexIsReady() });
