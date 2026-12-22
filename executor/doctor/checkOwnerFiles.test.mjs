import assert from "node:assert/strict";
import { writeFile } from "node:fs/promises";
import path from "node:path";
import { test } from "node:test";
import { inTemporaryFolder } from "../folderForTest.mjs";
import { checkOwnerFiles } from "./checkOwnerFiles.mjs";

test("no files is fine, and a broken one is pointed out without hiding the others", () => inTemporaryFolder(async (folder) => {
  assert.ok((await checkOwnerFiles(folder)).every((check) => check.status === "ok"));
  await writeFile(path.join(folder, "modes.json"), "{");
  assert.deepEqual((await checkOwnerFiles(folder)).map((check) => check.status), ["ok", "missing", "ok"]);
}));
