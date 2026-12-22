import assert from "node:assert/strict";
import { test } from "node:test";
import { inTemporaryFolder } from "../folderForTest.mjs";
import { readPolicy, writePolicy } from "./policyFile.mjs";

test("nothing saved is no limit, and what is saved comes back", () => inTemporaryFolder(async (folder) => {
  assert.deepEqual(await readPolicy(folder), { maxCalls: null, maxCostUsd: null, maxParallel: null });
  await writePolicy(folder, { maxCalls: 5, maxParallel: 2 });
  assert.deepEqual(await readPolicy(folder), { maxCalls: 5, maxCostUsd: null, maxParallel: 2 });
  await assert.rejects(writePolicy(folder, { maxParallel: 9 }), /1 to 8/);
}));
