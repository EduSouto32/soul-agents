import assert from "node:assert/strict";
import { test } from "node:test";
import { phase, TWO_QUESTIONS } from "./phasesForTest.mjs";
import { repairPhases, returnTargets } from "./repairPhases.mjs";

test("sound phases stay as they are", () => assert.deepEqual(repairPhases(TWO_QUESTIONS), [...TWO_QUESTIONS]));
test("without the condition before it, a phase continues nothing", () =>
  assert.deepEqual(repairPhases([phase("a"), phase("b", { continues: true, then: "a" })]), [phase("a"), phase("b")]));
test("a return to a phase that is gone, or that now comes later, is dropped", () => {
  assert.deepEqual(repairPhases([phase("a"), phase("b", { if: "x", then: "gone" })])[1], phase("b", { if: "x" }));
  assert.deepEqual(repairPhases([phase("b", { if: "x", then: "a" }), phase("a")])[0], phase("b", { if: "x" }));
});
test("a branch only goes back to an earlier phase that always runs", () => assert.deepEqual(returnTargets(TWO_QUESTIONS, 4), ["plan", "build"]));
