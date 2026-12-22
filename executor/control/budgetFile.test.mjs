import assert from "node:assert/strict";
import { writeFile } from "node:fs/promises";
import path from "node:path";
import { test } from "node:test";
import { ExecutionError } from "../execution/executionError.mjs";
import { BUDGET_FILE, readBudget, validateBudget, writeBudget } from "./budgetFile.mjs";
import { inTemporaryFolder } from "../folderForTest.mjs";

test("an execution without the file has no budget", () => inTemporaryFolder(async (folder) => assert.equal(await readBudget(folder), null)));

test("reads what it wrote", () => inTemporaryFolder(async (folder) => {
  await writeBudget(folder, { maxCostUsd: 1.5 });
  assert.deepEqual(await readBudget(folder), { maxCalls: null, maxCostUsd: 1.5 });
}));

test("a broken budget is an error, never no limit", () => inTemporaryFolder(async (folder) => {
  await writeFile(path.join(folder, BUDGET_FILE), "{");
  await assert.rejects(readBudget(folder), ExecutionError);
}));

test("refuses zero, negative, fraction of a call and what is not a number", () => {
  for (const budget of [{ maxCalls: 0 }, { maxCalls: -1 }, { maxCalls: 1.5 }, { maxCalls: NaN }, { maxCostUsd: 0 }, { maxCostUsd: Infinity }, { maxCostUsd: "2" }]) {
    assert.throws(() => validateBudget(budget), ExecutionError);
  }
});
