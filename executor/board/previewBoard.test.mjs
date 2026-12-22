import assert from "node:assert/strict";
import { test } from "node:test";
import { partForTest, planForTest } from "../plan/planForTest.mjs";
import { validatePlan } from "../plan/validatePlan.mjs";
import { buildPreview } from "../preview/buildPreview.mjs";
import { previewBoard } from "./previewBoard.mjs";

const plan = planForTest([partForTest("a"), partForTest("b", { role: "front", review: false, dependsOn: ["a"] })]);
function board(decision = "normal") {
  const averages = { implementer: { costUsd: 1.5, calls: 2 } };
  const preview = buildPreview({ plan, waves: validatePlan(plan).waves, decision, available: ["gemini", "opencode", "implementer", "tester"], modelOf: () => "vendor/model", averages });
  return previewBoard({ plan, preview, averages, decision, budget: "none", warnings: ["w"] });
}

test("shows the task, who takes it, what it waits for and the known cost", () => {
  const { waves: [[a], [b]], live, final } = board();
  assert.deepEqual([a.task, a.who, a.spend, a.state], ["Do a.", "implementer · model", "about $1.50 per call", null]);
  assert.deepEqual([b.dependsOn, b.spend], [["a"], null]);
  assert.deepEqual([live, final], [false, { check: "npm test", state: null }]);
});
test("a part without quota waits, with the reason", () => {
  const [[a]] = board("claude-at-limit").waves;
  assert.equal(a.who, "waits");
  assert.match(a.note, /Claude/);
});
