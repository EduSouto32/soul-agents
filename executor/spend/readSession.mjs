// Reads the responses of a Claude session: the transcript itself and the ones of its subagents (<session>/subagents/*.jsonl).
// Claude writes one line per content block, all with the id and the usage of the same response: only one of them counts.
import { createReadStream } from "node:fs";
import { readdir } from "node:fs/promises";
import path from "node:path";
import { createInterface } from "node:readline";

/** @typedef {{ model: string, usage: object, delegated: boolean }} SessionResponse */

/** @param {string} transcript @returns {Promise<SessionResponse[]>} */
export async function readSession(transcript) {
  const responses = new Map();
  await readFileInto(responses, transcript, false);
  for (const file of await subagentsOf(transcript)) await readFileInto(responses, file, true);
  return [...responses.values()];
}

async function subagentsOf(transcript) {
  const folder = path.join(path.dirname(transcript), path.basename(transcript, ".jsonl"), "subagents");
  try {
    return (await readdir(folder)).filter((name) => name.endsWith(".jsonl")).sort().map((name) => path.join(folder, name));
  } catch (error) {
    if (error.code === "ENOENT") return [];
    throw error;
  }
}

async function readFileInto(responses, file, subagent) {
  for await (const line of createInterface({ input: createReadStream(file, "utf8"), crlfDelay: Infinity })) {
    const event = parseLine(line);
    const { id, model, usage } = event?.type === "assistant" ? (event.message ?? {}) : {};
    if (typeof id !== "string" || typeof model !== "string" || !usage) continue;
    // The last line of a response has its final count; the first file that has it says who asked for it.
    const delegated = responses.get(id)?.delegated ?? (subagent || event.isSidechain === true);
    responses.set(id, { model, usage, delegated });
  }
}

function parseLine(line) {
  try {
    return JSON.parse(line);
  } catch {
    return null; // the line the running session is still writing
  }
}
