import assert from "node:assert/strict";
import { test } from "node:test";
import { playbookErrors } from "./validatePlaybooks.mjs";

const phase = { id: "do", who: "lead", does: "It." };
const errors = (changes) => playbookErrors({ playbooks: { x: { name: "X", goal: "G", pickWhen: "P", phases: [phase], ...changes } } });

test("a small playbook is valid, and so is an empty set", () => {
  assert.deepEqual(errors({}), []);
  assert.deepEqual(playbookErrors({ playbooks: {} }), []);
});
test("says what is wrong and where", () => {
  assert.match(errors({ goal: " " })[0], /x\.goal/);
  assert.match(errors({ phases: [] })[0], /at least one phase/);
  assert.match(errors({ phases: [phase, phase] })[0], /repeated/);
  assert.match(errors({ phases: [{ ...phase, who: "parts", role: "nope", count: 9 }] }).join(), /role.*does not exist.*from 1 to 8/);
  assert.match(errors({ phases: [{ ...phase, role: "front" }] })[0], /only apply to who "parts"/);
  assert.match(errors({ phases: [{ ...phase, extra: 1 }] })[0], /unknown field/);
  assert.match(errors({ phases: [null] })[0], /expected an object/);
});
test("a branch says where it goes: on, back to a phase that always runs, or to the end", () => {
  const branch = { ...phase, id: "fix", if: "it failed" };
  for (const then of ["do", "done"]) assert.deepEqual(errors({ phases: [phase, { ...branch, then }] }), []);
  assert.match(errors({ phases: [phase, { ...branch, then: "nope" }] })[0], /then: "done", or the id/);
  assert.match(errors({ phases: [phase, { ...phase, id: "b", then: "do" }] })[0], /only a phase with a condition/);
  assert.match(errors({ phases: [phase, { ...branch, then: "do" }, { ...phase, id: "more", continues: true }] })[0], /put it there/);
});
test("only a branch can be continued", () => {
  assert.deepEqual(errors({ phases: [{ ...phase, if: "x" }, { ...phase, id: "b", continues: true }] }), []);
  assert.match(errors({ phases: [phase, { ...phase, id: "b", continues: true }] })[0], /only right after a phase with a condition/);
});
test("refuses what is not a set of playbooks", () => {
  for (const data of [null, [], {}, { playbooks: [] }]) assert.equal(playbookErrors(data).length, 1);
  assert.match(playbookErrors({ playbooks: { "Bad Id": {} } })[0], /lowercase/);
});
