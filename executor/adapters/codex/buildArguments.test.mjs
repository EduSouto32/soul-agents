import assert from "node:assert/strict";
import { test } from "node:test";
import { buildArguments } from "./buildArguments.mjs";

const args = (mode) => buildArguments({ mode, folder: "/part", schemaFile: "/log.schema.json" });
const after = (list, flag) => list[list.indexOf(flag) + 1];

test("reading cannot write, writing stays in the folder, and the protection is never bypassed", () => {
  assert.equal(after(args("read"), "--sandbox"), "read-only");
  assert.equal(after(args("implement"), "--sandbox"), "workspace-write");
  for (const mode of ["read", "implement"]) assert.ok(!args(mode).some((arg) => /danger|bypass|--trust|--add-dir/.test(arg)));
});
test("runs alone: without the owner's config, hooks, subagents or a saved session, and the prompt comes through stdin", () => {
  const list = args("read");
  for (const flag of ["--ignore-user-config", "--no-subagents", "--ephemeral", "--json"]) assert.ok(list.includes(flag), flag);
  assert.equal(after(list, "--disable"), "hooks");
  assert.equal(after(list, "--cd"), "/part");
  assert.equal(list.at(-1), "-");
});
test("an unknown mode is refused", () => assert.throws(() => args("auto"), /unknown mode/));
