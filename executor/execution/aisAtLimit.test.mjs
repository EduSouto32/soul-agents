import assert from "node:assert/strict";
import { test } from "node:test";
import { aisAtLimit, codexAtLimit, QUOTA_DECISIONS, withoutCodex } from "./aisAtLimit.mjs";

test("Codex adds to any decision about Claude and Gemini", () => {
  assert.deepEqual(aisAtLimit("normal"), []);
  for (const decision of QUOTA_DECISIONS) {
    assert.deepEqual(aisAtLimit(codexAtLimit(decision)), [...aisAtLimit(decision), "Codex"]);
    assert.equal(withoutCodex(codexAtLimit(decision)), decision);
  }
});
test("what is not a decision is not 'nothing at the limit'", () => {
  for (const text of ["", "other", "normal+other", "+codex-at-limit"]) assert.equal(aisAtLimit(text), null);
});
