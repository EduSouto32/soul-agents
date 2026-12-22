import assert from "node:assert/strict";
import { test } from "node:test";
import { readEventUsage } from "./readEventUsage.mjs";

const step = (cost, tokens) => JSON.stringify({ type: "step_finish", part: { cost, tokens } });

test("adds up the steps, with the reasoning in the output", () => {
  const stdout = [step(0.1, { input: 10, output: 2, reasoning: 3, cache: { read: 5, write: 1 } }), '{"type":"text","part":{"text":"x"}}', step(0.2, { input: 1, output: 1 })].join("\r\n");
  const { costUsd, tokens } = readEventUsage(stdout);
  assert.ok(Math.abs(costUsd - 0.3) < 1e-9);
  assert.deepEqual(tokens, { input: 11, cacheRead: 5, cacheWrite: 1, output: 6 });
});

test("a cut line does not lose the others", () => {
  assert.equal(readEventUsage(`${step(0, { input: 4, output: 0 })}\n{"part":{"tok`).tokens.input, 4);
});

test("no step with usage is not reported", () => {
  for (const stdout of ["", "null", '{"part":null}', '{"type":"text","part":{"text":"x"}}']) assert.equal(readEventUsage(stdout), null);
});
