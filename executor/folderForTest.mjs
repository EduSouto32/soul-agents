// A temporary folder for a test, deleted at the end.
import { mkdtemp, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";

/** @param {(folder: string) => Promise<void>} body */
export async function inTemporaryFolder(body) {
  const folder = await mkdtemp(path.join(tmpdir(), "soul-agents-control-"));
  try {
    await body(folder);
  } finally {
    await rm(folder, { recursive: true, force: true });
  }
}
