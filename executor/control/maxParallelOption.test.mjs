import assert from "node:assert/strict";
import { test } from "node:test";
import { maxParallelFromOptions } from "./maxParallelOption.mjs";

test("accepts 1 to 8, and not given is null", () => {
  assert.deepEqual([{}, { "max-parallel": "1" }, { "max-parallel": "8" }].map(maxParallelFromOptions), [null, 1, 8]);
});
test("refuses what is out of the limits or is not a whole number", () => {
  for (const value of ["0", "9", "1.5", "x", ""]) assert.throws(() => maxParallelFromOptions({ "max-parallel": value }), /from 1 to 8/);
});
