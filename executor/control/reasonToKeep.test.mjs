import assert from "node:assert/strict";
import { test } from "node:test";
import { reasonToKeep } from "./reasonToKeep.mjs";

const now = new Date("2026-12-21T00:00:00Z");
const record = { status: "completed", promotion: { instant: "2026-12-07T00:00:00Z" } };
const data = { record, error: null, running: false, worktrees: 0, olderThanDays: 14, now };

test("promoted exactly at the age limit may go; one millisecond before, it stays", () => {
  assert.equal(reasonToKeep(data), null);
  assert.match(reasonToKeep({ ...data, now: new Date(now - 1) }), /less than 14 days/);
});

test("keeps whatever still has work in it", () => {
  assert.match(reasonToKeep({ ...data, running: true }), /running/);
  assert.match(reasonToKeep({ ...data, record: { ...record, status: "incomplete" } }), /did not finish/);
  assert.match(reasonToKeep({ ...data, record: { ...record, promotion: undefined } }), /not promoted/);
  assert.match(reasonToKeep({ ...data, worktrees: 1 }), /1 worktree$/);
  assert.match(reasonToKeep({ ...data, record: null, error: "broken" }), /cannot be read/);
});
