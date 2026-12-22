import assert from "node:assert/strict";
import { test } from "node:test";
import { buildReport } from "./buildReport.mjs";
import { recordForTest } from "./reportForTest.mjs";
import { renderStatus } from "./renderStatus.mjs";

const build = (changes, data = {}) => buildReport({ record: recordForTest(changes), running: false, budget: null, marks: {}, journal: [], ...data });
const done = { parts: [{ id: "a", role: "rule", state: "done" }] };

test("a part in awaiting-review belongs to the owner, whatever the status", () => assert.match(renderStatus(build()), /Next: the owner decides/));
test("while it runs there is no next step", () => assert.doesNotMatch(renderStatus(build({}, { running: true })), /Next:/));
test("completed asks to promote, and promoted asks for nothing", () => {
  assert.match(renderStatus(build({ ...done, status: "completed" })), /Next: `promote`/);
  assert.doesNotMatch(renderStatus(build({ ...done, status: "completed", promotion: { branch: "x" } })), /Next:/);
});
test("each way of stopping says how to go on", () => {
  assert.match(renderStatus(build({ ...done, status: "stopped-by-budget" })), /raise it with `budget`/);
  assert.match(renderStatus(build({ ...done, status: "stopped-by-quota" })), /wait for the quota/);
  assert.match(renderStatus(build({ ...done, status: null })), /its process is gone/);
  assert.match(renderStatus(build({ ...done, status: "incomplete" })), /fix the cause/);
});
