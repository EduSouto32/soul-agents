import assert from "node:assert/strict";
import { writeFile } from "node:fs/promises";
import path from "node:path";
import { test } from "node:test";
import { pathToFileURL } from "node:url";
import { inTemporaryFolder } from "../folderForTest.mjs";
import { inlineModules } from "./inlineModules.mjs";

async function write(folder, files) {
  return Promise.all(Object.entries(files).map(async ([name, text]) => {
    await writeFile(path.join(folder, name), text);
    return pathToFileURL(path.join(folder, name));
  }));
}

test("exports become plain declarations, and an import of a module already there goes away", () => inTemporaryFolder(async (folder) => {
  const files = await write(folder, { "a.mjs": "export const a = 1;\n", "b.mjs": 'import { a } from "./a.mjs";\nexport const b = a;\n' });
  assert.equal(inlineModules(files), "const a = 1;\n\nconst b = a;\n");
}));
test("an import of a module that is not there, or comes later, is refused", () => inTemporaryFolder(async (folder) => {
  const [a, b] = await write(folder, { "a.mjs": "export const a = 1;\n", "b.mjs": 'import { a } from "./a.mjs";\n' });
  assert.throws(() => inlineModules([b, a]), /does not come before it/);
}));
test("another kind of import is refused", () => inTemporaryFolder(async (folder) => {
  const files = await write(folder, { "a.mjs": 'import a from "./b.mjs";\n' });
  assert.throws(() => inlineModules(files), /cannot take/);
}));
