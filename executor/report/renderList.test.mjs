import assert from "node:assert/strict";
import { test } from "node:test";
import { buildReport } from "./buildReport.mjs";
import { recordForTest } from "./reportForTest.mjs";
import { renderList } from "./renderList.mjs";

test("an empty repository says so", () => assert.match(renderList([], null), /No executions/));
test("one line per execution, and the unreadable one does not hide the others", () => {
  const report = buildReport({ record: recordForTest(), running: false, budget: null, marks: {}, journal: [] });
  const lines = renderList([{ id: "x1", error: "broken", report: null }, { id: report.id, error: null, report }], report.id).split("\n");
  assert.match(lines[0], /^  x1  unreadable: broken/);
  assert.match(lines[1], /^\* .*incomplete, 1\/2 parts, 4 calls, \$1\.75\+  Cancel orders\./);
});
