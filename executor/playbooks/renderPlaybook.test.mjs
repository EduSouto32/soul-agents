import assert from "node:assert/strict";
import { test } from "node:test";
import { renderPlaybook, renderPlaybookList } from "./renderPlaybook.mjs";

const playbook = { name: "X", goal: "G", pickWhen: "P", next: "y", phases: [{ id: "a", who: "lead", does: "Plan." }, { id: "b", who: "parts", role: "front", count: 2, does: "Build.", if: "needed" }] };

test("shows who does each phase and its condition", () => {
  const text = renderPlaybook("x", playbook);
  assert.match(text, /1\. a: you\n   Plan\./);
  assert.match(text, /2\. b: 2 x front \(gemini\)\n   Build\.\n   only if: needed/);
  assert.match(text, /Then: y/);
});
test("shows what continues a branch and where the branch goes", () => {
  const phases = [...playbook.phases, { id: "c", who: "lead", does: "Fix.", continues: true, then: "a" }];
  assert.match(renderPlaybook("x", { ...playbook, phases }), /3\. c: you\n   Fix\.\n   only if: b ran\n   then: back to a/);
});
test("the list says when to pick each one", () => assert.equal(renderPlaybookList({ x: playbook }), "x\n    P"));
