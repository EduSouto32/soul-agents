import assert from "node:assert/strict";
import { test } from "node:test";
import { buildReport } from "./buildReport.mjs";
import { recordForTest } from "./reportForTest.mjs";

const build = (changes, data = {}) => buildReport({ record: recordForTest(changes), running: false, budget: null, marks: {}, journal: [], ...data });

test("splits the spend per part, per executor and what was redone", () => {
  const report = build();
  assert.deepEqual(report.parts.map((part) => part.spend.costUsd), [1.75, null]);
  assert.deepEqual(report.byExecutor.map(({ executor, spend }) => [executor, spend.costUsd]), [["implementer", 1.5], ["reviewer", 0.25], ["gemini", null]]);
  assert.equal(report.redone.costUsd, 0.5);
  assert.equal(report.total.costUsd, 1.75);
  assert.equal(report.total.callsWithoutCost, 1);
});

test("splits the spend by the owner's mark, with the unmarked apart", () => {
  const report = build({}, { marks: { a: { mark: "used", why: "merged" } } });
  assert.deepEqual(report.byMark.map(({ mark, spend }) => [mark, spend.calls]), [["used", 3], [null, 1]]);
  assert.equal(report.parts[0].markReason, "merged");
});

test("an execution from before the measurement is told apart from one that cost nothing", () => {
  const report = build({ calls: undefined });
  assert.equal(report.measured, false);
  assert.equal(report.total.costUsd, null);
});

test("the live process decides whether it is running; without it and without a status, it died", () => {
  assert.equal(build({ status: null }, { running: true }).status, "running");
  assert.equal(build({ status: null }, { running: true }).end, null);
  assert.equal(build({ status: null }).status, "stopped without closing");
});
