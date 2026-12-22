import assert from "node:assert/strict";
import { appendFile } from "node:fs/promises";
import path from "node:path";
import { test } from "node:test";
import { ExecutionError } from "../execution/executionError.mjs";
import { inTemporaryFolder } from "../folderForTest.mjs";
import { appendJournal, readJournal } from "./journalFile.mjs";

const instant = new Date(0);

test("no file is an empty journal, and entries come back in order", () => inTemporaryFolder(async (folder) => {
  assert.deepEqual(await readJournal(folder), []);
  await appendJournal(folder, { kind: "note", text: " two\nlines ", instant });
  await appendJournal(folder, { kind: "switch", text: "to freeform", instant, playbook: null });
  assert.deepEqual(await readJournal(folder), [
    { instant: instant.toISOString(), kind: "note", text: "two\nlines" },
    { instant: instant.toISOString(), kind: "switch", text: "to freeform", playbook: null },
  ]);
}));

test("refuses an empty note and an unknown kind", () => inTemporaryFolder(async (folder) => {
  await assert.rejects(appendJournal(folder, { kind: "note", text: " ", instant }), ExecutionError);
  await assert.rejects(appendJournal(folder, { kind: "x", text: "a", instant }), ExecutionError);
}));

test("a broken line says which one it is", () => inTemporaryFolder(async (folder) => {
  await appendJournal(folder, { kind: "note", text: "a", instant });
  await appendFile(path.join(folder, "journal.jsonl"), "{\n");
  await assert.rejects(readJournal(folder), /line 2/);
}));
