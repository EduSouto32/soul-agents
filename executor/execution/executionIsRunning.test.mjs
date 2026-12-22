import assert from "node:assert/strict";
import { writeFile } from "node:fs/promises";
import path from "node:path";
import { test } from "node:test";
import { inTemporaryFolder } from "../folderForTest.mjs";
import { executionIsRunning } from "./executionIsRunning.mjs";
import { LOCK_FILE } from "./lockExecution.mjs";

const lock = (folder, text) => writeFile(path.join(folder, LOCK_FILE), text);

test("without a lock it is not running", () => inTemporaryFolder(async (folder) => assert.equal(await executionIsRunning(folder), false)));
test("the life of the lock's owner decides", () => inTemporaryFolder(async (folder) => {
  await lock(folder, JSON.stringify({ pid: 7, token: "t" }));
  assert.equal(await executionIsRunning(folder, { processAlive: (pid) => pid === 7 }), true);
  assert.equal(await executionIsRunning(folder, { processAlive: () => false }), false);
}));
test("a lock being written counts as running", () => inTemporaryFolder(async (folder) => {
  await lock(folder, "");
  assert.equal(await executionIsRunning(folder, { processAlive: () => false }), true);
}));
