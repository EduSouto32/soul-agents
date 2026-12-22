import assert from "node:assert/strict";
import { test } from "node:test";
import { partForTest, planForTest } from "../plan/planForTest.mjs";
import { buildReport } from "../report/buildReport.mjs";
import { recordForTest } from "../report/reportForTest.mjs";
import { executionBoard } from "./executionBoard.mjs";

const plan = planForTest([partForTest("a"), partForTest("b", { role: "front", review: false })]);
const board = (changes, running = true) => executionBoard({ plan, waves: [["a", "b"]], report: buildReport({ record: recordForTest(changes), running, budget: null, marks: {}, journal: [] }) });
const { calls, parts } = recordForTest();
const running = (steps) => board({ parts: [{ ...parts[0], state: "running" }, parts[1]], calls: calls.filter((call) => call.part === "a").slice(0, steps) }).waves[0][0].state;

test("the last call says what a running part is doing", () => {
  assert.equal(running(0), "working");
  assert.equal(running(1), "checking and reviewing");
  assert.equal(running(2), "review done");
});
test("the calls of an earlier attempt do not count as this one's", () =>
  assert.equal(board({ parts: [{ ...parts[0], state: "running", attempts: 2 }, parts[1]] }).waves[0][0].state, "working"));
test("a process that is gone leaves the state as recorded, and the board is not live", () => {
  const stopped = board({ status: undefined, parts: [{ ...parts[0], state: "running" }, parts[1]] }, false);
  assert.deepEqual([stopped.live, stopped.waves[0][0].state, stopped.situation], [false, "running", "stopped without closing"]);
});
test("the final check runs once every part is done, and keeps its result", () => {
  const done = { parts: parts.map((part) => ({ ...part, state: "done" })) };
  assert.equal(board({}).final.state, "pending");
  assert.equal(board(done).final.state, "working");
  assert.equal(board({ ...done, finalCheck: { green: true } }, false).final.state, "done");
  assert.equal(board({ ...done, finalCheck: { green: false } }, false).final.state, "failed");
});
test("shows what a part spent and why its executor changed", () => {
  const [a, b] = board({}).waves[0];
  assert.equal(a.spend, "3 calls, 3m 15s, $1.75");
  assert.deepEqual([b.spend, b.note], ["1 call, 1m 5s", "Gemini at the quota limit"]);
});
