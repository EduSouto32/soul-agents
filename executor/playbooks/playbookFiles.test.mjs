import assert from "node:assert/strict";
import { readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { test } from "node:test";
import { inTemporaryFolder } from "../folderForTest.mjs";
import { PlaybookError } from "./playbookError.mjs";
import { findPlaybook, installPlaybooks, readPlaybooks } from "./playbookFiles.mjs";

const own = (name) => JSON.stringify({ playbooks: { direct: { name, goal: "G", pickWhen: "P", phases: [{ id: "a", who: "lead", does: "It." }] } } });

test("the bundled ones are valid, and every next points to one that exists", () => inTemporaryFolder(async (folder) => {
  const playbooks = await readPlaybooks(folder);
  assert.equal(Object.keys(playbooks).length, 11);
  for (const { next } of Object.values(playbooks)) if (next) findPlaybook(playbooks, next);
  assert.throws(() => findPlaybook(playbooks, "nope"), PlaybookError);
}));

test("the owner's win over the bundled, and the ones replaced are kept", () => inTemporaryFolder(async (folder) => {
  const file = path.join(folder, "download.json");
  for (const name of ["First", "Second"]) {
    await writeFile(file, own(name));
    await installPlaybooks(folder, file);
  }
  assert.equal((await readPlaybooks(folder)).direct.name, "Second");
  assert.match(await readFile(path.join(folder, "playbooks.previous.json"), "utf8"), /First/);
}));

test("an invalid file is refused and changes nothing", () => inTemporaryFolder(async (folder) => {
  const file = path.join(folder, "download.json");
  for (const text of ["{", '{"playbooks":{"x":{}}}']) {
    await writeFile(file, text);
    await assert.rejects(installPlaybooks(folder, file), PlaybookError);
  }
  assert.equal((await readPlaybooks(folder)).direct.name, "Direct");
}));
