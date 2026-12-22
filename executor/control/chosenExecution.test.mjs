import assert from "node:assert/strict";
import { test } from "node:test";
import { inTemporaryFolder } from "../folderForTest.mjs";
import { chooseExecution, currentExecution } from "./chosenExecution.mjs";

test("the choice holds until another execution starts or the chosen one is gone", () => inTemporaryFolder(async (folder) => {
  assert.equal(await currentExecution(folder, []), null);
  assert.equal(await currentExecution(folder, ["b", "a"]), "b");
  await chooseExecution(folder, { id: "a", latest: "b" });
  assert.equal(await currentExecution(folder, ["b", "a"]), "a");
  assert.equal(await currentExecution(folder, ["c", "b", "a"]), "c");
  assert.equal(await currentExecution(folder, ["b"]), "b");
}));
