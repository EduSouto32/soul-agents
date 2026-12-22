import assert from "node:assert/strict";
import { test } from "node:test";
import { ExecutionError } from "../execution/executionError.mjs";
import { inTemporaryFolder } from "../folderForTest.mjs";
import { readMarks, writeMark } from "./marksFile.mjs";

const instant = new Date(0);

test("no file is no marks", () => inTemporaryFolder(async (folder) => assert.deepEqual(await readMarks(folder), {})));

test("keeps one mark per part, the last one", () => inTemporaryFolder(async (folder) => {
  await writeMark(folder, { part: "a", mark: "used", instant });
  await writeMark(folder, { part: "b", mark: "partial", instant });
  await writeMark(folder, { part: "a", mark: "discarded", why: "redone by hand", instant });
  const marks = await readMarks(folder);
  assert.deepEqual([marks.a.mark, marks.a.why, marks.b.mark], ["discarded", "redone by hand", "partial"]);
}));

test("refuses a mark that does not exist", () => inTemporaryFolder(async (folder) => {
  await assert.rejects(writeMark(folder, { part: "a", mark: "great", instant }), ExecutionError);
}));
