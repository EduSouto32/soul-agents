import assert from "node:assert/strict";
import { test } from "node:test";
import { buildFlow } from "./buildFlow.mjs";
import { followFlow } from "./followFlow.mjs";
import { phase, TWO_QUESTIONS } from "./phasesForTest.mjs";

const pathOf = (phases, ...yes) => [...followFlow(buildFlow(phases), new Set(yes))].filter((id) => !id.includes(">"));

test("without an answer yes, the branches stay out", () =>
  assert.deepEqual(pathOf(TWO_QUESTIONS), ["phase:plan", "question:read", "phase:build", "question:fix", "result"]));
test("yes takes the whole branch", () =>
  assert.deepEqual(pathOf(TWO_QUESTIONS, "question:read"), ["phase:plan", "question:read", "phase:read", "phase:settle", "phase:build", "question:fix", "result"]));
test("a return is followed once and still reaches the result", () => {
  const path = followFlow(buildFlow(TWO_QUESTIONS), new Set(["question:fix"]));
  for (const id of ["phase:fix", "phase:fix>phase:build", "question:fix>result", "result"]) assert.ok(path.has(id), id);
});
test("a branch that finishes skips the rest", () =>
  assert.deepEqual(pathOf([phase("a", { if: "x", then: "done" }), phase("b")], "question:a"), ["question:a", "phase:a", "result"]));
