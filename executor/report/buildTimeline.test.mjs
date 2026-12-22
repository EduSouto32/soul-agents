import assert from "node:assert/strict";
import { test } from "node:test";
import { buildTimeline } from "./buildTimeline.mjs";

const at = (minute) => new Date(minute * 60_000).toISOString();
const call = (start, end) => ({ start: at(start), end: at(end) });
const near = (a, b) => assert.ok(Math.abs(a - b) < 1e-6, `${a} is not ${b}`);

test("no calls is an empty timeline", () => assert.deepEqual(buildTimeline([]).segments, []));
test("calls side by side share the time", () => {
  const { segments, milliseconds } = buildTimeline([call(0, 10), call(5, 10)]);
  assert.deepEqual(segments.map(({ left, width }) => [left, width]), [[0, 100], [50, 50]]);
  assert.equal(milliseconds, 600_000);
});
test("an idle day becomes a short pause, and everything still fits", () => {
  const { segments, pauses } = buildTimeline([call(0, 10), call(1500, 1510)]);
  assert.equal(pauses.length, 1);
  assert.equal(pauses[0].milliseconds, 1490 * 60_000);
  near(segments[1].left + segments[1].width, 100);
  near(segments[1].left, pauses[0].left + pauses[0].width);
});
test("idle under five minutes is part of the work; exactly five is a pause", () => {
  assert.equal(buildTimeline([call(0, 1), call(5.9, 7)]).pauses.length, 0);
  assert.equal(buildTimeline([call(0, 1), call(6, 7)]).pauses.length, 1);
});
test("calls that took no time do not divide by zero", () => assert.ok(Number.isFinite(buildTimeline([call(3, 3)]).segments[0].left)));
