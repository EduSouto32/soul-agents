import assert from "node:assert/strict";
import { mkdir, utimes, writeFile } from "node:fs/promises";
import path from "node:path";
import { test } from "node:test";
import { inTemporaryFolder } from "../folderForTest.mjs";
import { findTranscript } from "./findTranscript.mjs";
import { SpendError } from "./spendError.mjs";

const withSessions = (body) => inTemporaryFolder(async (config) => {
  const project = path.join(config, "projects", "C--work-x");
  await mkdir(project, { recursive: true });
  for (const [name, when] of [["old", 1000], ["new", 2000]]) {
    const file = path.join(project, `${name}.jsonl`);
    await writeFile(file, "");
    await utimes(file, when, when);
  }
  await body((session, running) => findTranscript({ folder: "C:\\work\\x", session, env: { CLAUDE_CONFIG_DIR: config, CLAUDE_CODE_SESSION_ID: running } }).then((file) => path.basename(file)));
});

test("the session asked for wins, then the one running, then the most recent", () => withSessions(async (find) => {
  assert.equal(await find("old", "new"), "old.jsonl");
  assert.equal(await find(undefined, "old"), "old.jsonl");
  assert.equal(await find(undefined, "elsewhere"), "new.jsonl");
}));

test("a session asked for that does not exist is an error, never another session", () => withSessions((find) => assert.rejects(find("nope"), SpendError)));
test("a path in place of the id is refused", () => withSessions((find) => assert.rejects(find("../old"), SpendError)));
test("a folder without sessions says so", () => inTemporaryFolder((config) => assert.rejects(findTranscript({ folder: "x", env: { CLAUDE_CONFIG_DIR: config } }), /no Claude session/)));
