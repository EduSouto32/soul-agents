import assert from "node:assert/strict";
import { test } from "node:test";
import { planWith, planWithout } from "./changePlan.mjs";
import { partForTest, planForTest } from "./planForTest.mjs";

test("taking a part out names who waited for it, and leaves the original as it was", () => {
  const plan = planForTest([partForTest("a"), partForTest("b", { dependsOn: ["a"] }), partForTest("c")]);
  const { plan: next, orphans } = planWithout(plan, ["a"]);
  assert.deepEqual(next.parts.map((part) => part.id), ["b", "c"]);
  assert.deepEqual(orphans, ["b"]);
  assert.deepEqual(planWithout(plan, ["a", "b"]).orphans, []);
  assert.equal(plan.parts.length, 3);
});
test("new parts go to the end", () => assert.deepEqual(planWith(planForTest(), [partForTest("z")]).parts.map((part) => part.id), ["a", "z"]));
