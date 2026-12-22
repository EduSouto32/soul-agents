import assert from "node:assert/strict";
import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import { test } from "node:test";
import { inTemporaryFolder } from "../folderForTest.mjs";
import { readSession } from "./readSession.mjs";

const line = (id, output_tokens, extra = {}) => JSON.stringify({ type: "assistant", message: { id, model: "m", usage: { output_tokens } }, ...extra });

test("counts each response once with its last usage, skips other lines and a cut one, and tells subagents apart", () => inTemporaryFolder(async (folder) => {
  const transcript = path.join(folder, "s1.jsonl");
  await mkdir(path.join(folder, "s1", "subagents"), { recursive: true });
  await writeFile(transcript, [line("r1", 1), line("r1", 9), '{"type":"user"}', "null", line("r2", 2, { isSidechain: true }), '{"type":"assis'].join("\n"));
  await writeFile(path.join(folder, "s1", "subagents", "agent-1.jsonl"), [line("r3", 3), line("r1", 9)].join("\n"));
  const responses = await readSession(transcript);
  assert.deepEqual(responses.map(({ usage, delegated }) => [usage.output_tokens, delegated]), [[9, false], [2, true], [3, true]]);
}));

test("a session without subagents only has its own responses", () => inTemporaryFolder(async (folder) => {
  await writeFile(path.join(folder, "s.jsonl"), line("r", 1));
  assert.equal((await readSession(path.join(folder, "s.jsonl"))).length, 1);
}));
