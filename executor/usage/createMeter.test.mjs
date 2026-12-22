import assert from "node:assert/strict";
import { test } from "node:test";
import { createMeter } from "./createMeter.mjs";

const usage = { costUsd: 0.5, tokens: null };

function meterFor({ budget = null, calls, addCall } = {}) {
  const record = { calls };
  const warnings = [];
  const writer = { record: () => record, addCall: addCall ?? (async (call) => { record.calls = [...(record.calls ?? []), call]; }) };
  const meter = createMeter({ writer, now: () => new Date(0), readBudget: async () => budget, warn: (line) => warnings.push(line) });
  return { meter, record, warnings };
}
const who = { part: "a", attempt: 1, executor: "gemini" };

test("records who ran, the step and the usage, and returns the adapter's answer with its options", async () => {
  const { meter, record } = meterFor();
  const run = meter.measure(async (_request, options) => { options.onUsage(usage); return options.folder; }, who);
  assert.equal(await run({}, { folder: "f" }), "f");
  assert.deepEqual(record.calls, [{ ...who, step: "work", start: new Date(0).toISOString(), end: new Date(0).toISOString(), usage }]);
});

test("a call that throws is recorded too, and its error comes out untouched", async () => {
  const { meter, record } = meterFor();
  const failure = new Error("broke");
  await assert.rejects(meter.measure(async (_r, { onUsage }) => { onUsage(usage); throw failure; }, who)({}, {}), (error) => error === failure);
  assert.deepEqual(record.calls[0].usage, usage);
});

test("tells work, fix, review and re-review apart", async () => {
  const { meter, record } = meterFor();
  const run = meter.measure(async () => {}, who);
  for (const request of [{}, { fix: [] }, { mode: "adversarial" }, { mode: "re-review" }]) await run(request, {});
  assert.deepEqual(record.calls.map((call) => call.step), ["work", "fix", "review", "re-review"]);
  assert.equal(record.calls[0].usage, null);
});

test("a usage that cannot be recorded becomes a warning and does not lose the work", async () => {
  const { meter, warnings } = meterFor({ addCall: async () => { throw new Error("disk full"); } });
  assert.equal(await meter.measure(async () => "ok", who)({}, {}), "ok");
  assert.match(warnings[0], /disk full/);
});

test("parts starting together do not pass the limit of calls", async () => {
  const { meter } = meterFor({ budget: { maxCalls: 2, maxCostUsd: null } });
  const reasons = await Promise.all(["a", "b", "c"].map((part) => meter.startPart(part)));
  assert.deepEqual(reasons.map((reason) => reason === null), [true, true, false]);
});

test("a part that ended without calling gives its room back", async () => {
  const { meter } = meterFor({ budget: { maxCalls: 1, maxCostUsd: null } });
  assert.equal(await meter.startPart("a"), null);
  meter.endPart("a");
  assert.equal(await meter.startPart("b"), null);
});
