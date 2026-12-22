// Whether codex can take a part: installed and logged in. Nothing is spent.
import { runTool } from "../shared/runTool.mjs";

/** @param {typeof runTool} [run] @returns {Promise<boolean>} */
export async function codexIsReady(run = runTool) {
  const { found, ok } = await run("codex", ["login", "status"]);
  return found && ok;
}
