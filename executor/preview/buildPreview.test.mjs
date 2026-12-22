import assert from "node:assert/strict";
import { test } from "node:test";
import { validatePlan } from "../plan/validatePlan.mjs";
import { partForTest, planForTest } from "../plan/planForTest.mjs";
import { buildPreview } from "./buildPreview.mjs";
import { renderPreview } from "./renderPreview.mjs";

const plan = planForTest([partForTest("a"), partForTest("b", { role: "front", review: false })]);
const preview = (changes) => buildPreview({
  plan, waves: validatePlan(plan).waves, decision: "normal", available: ["gemini", "opencode", "implementer", "tester"], modelOf: () => "model", averages: {}, ...changes,
});
const context = { decision: "normal", budget: "none", warnings: ["w"] };

test("counts from no fix to one fix per review", () => assert.deepEqual(preview().calls, { least: 3, most: 5 }));
test("estimates only with history, and says who has none", () => {
  assert.equal(preview().cost.least.costUsd, null);
  assert.match(renderPreview(preview(), context), /no estimate/);
  const { cost } = preview({ averages: { implementer: { costUsd: 1 }, reviewer: { costUsd: 0.5 } } });
  assert.deepEqual([cost.least.costUsd, cost.most.costUsd, cost.least.withoutHistory], [1.5, 3, ["gemini"]]);
});
test("a part that waits for the quota spends nothing, and says why", () => {
  const waiting = preview({ decision: "claude-at-limit" });
  assert.equal(waiting.calls.least, 1);
  assert.match(renderPreview(waiting, context), /a \(rule, reviewed\): waits: Claude at the quota limit/);
});
test("always says that nothing started, with the warnings", () => assert.match(renderPreview(preview(), context), /Warning: w\nNothing was started\./));
