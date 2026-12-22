import assert from "node:assert/strict";
import { test } from "node:test";
import { buildFlow } from "./buildFlow.mjs";
import { phase, TWO_QUESTIONS } from "./phasesForTest.mjs";

const edgesOf = (phases) => buildFlow(phases).edges.map(({ from, to, kind }) => `${from} ${kind} ${to}`);

test("phases without a condition go straight to the result", () =>
  assert.deepEqual(edgesOf([phase("a"), phase("b")]), ["phase:a next phase:b", "phase:b next result"]));
test("a condition becomes a question, and its branch goes on, comes back or returns", () =>
  assert.deepEqual(edgesOf(TWO_QUESTIONS), [
    "phase:plan next question:read", "question:read no phase:build", "question:read yes phase:read", "phase:read chain phase:settle", "phase:settle rejoin phase:build",
    "phase:build next question:fix", "question:fix no result", "question:fix yes phase:fix", "phase:fix back phase:build",
  ]));
test("a branch that finishes jumps to the result, except when the result is already next", () => {
  assert.ok(edgesOf([phase("a", { if: "x", then: "done" }), phase("b")]).includes("phase:a finish result"));
  assert.ok(edgesOf([phase("a", { if: "x", then: "done" })]).includes("phase:a rejoin result"));
});
