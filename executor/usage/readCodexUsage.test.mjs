import assert from "node:assert/strict";
import { test } from "node:test";
import { readCodexUsage } from "./readCodexUsage.mjs";

test("reads the tokens of the turn, with the cached ones apart, and no cost", () =>
  assert.deepEqual(readCodexUsage('{"type":"turn.started"}\n{"type":"turn.completed","usage":{"input_tokens":10,"cached_input_tokens":4,"output_tokens":3}}\n'), { costUsd: null, tokens: { input: 6, cacheRead: 4, cacheWrite: 0, output: 3 } }));
test("without a completed turn, nothing was reported", () => {
  for (const stdout of ["", "cut {", '{"type":"turn.failed"}']) assert.equal(readCodexUsage(stdout), null);
});
