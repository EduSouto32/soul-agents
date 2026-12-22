import assert from "node:assert/strict";
import { test } from "node:test";
import { AdapterOutputError, AdapterResponseError, AdapterTimeoutError } from "../shared/adapterErrors.mjs";
import { parseOutput } from "./parseOutput.mjs";

const message = (text) => ({ type: "item.completed", item: { type: "agent_message", text } });
const lines = (...events) => events.map((event) => JSON.stringify(event)).join("\n");
const parse = (stdout, changes = {}) => parseOutput({ code: 0, timedOut: false, stdout, ...changes }, { logFile: "x.log", timeoutMs: 1 });
const answer = { status: "DONE", summary: "ok", pending: "" };

test("the answer is the last message, not a comment along the way", () =>
  assert.deepEqual(parse(lines({ type: "thread.started" }, message("I will read it."), message(JSON.stringify(answer)), { type: "turn.completed" })), answer));
test("a failed turn says why, even with an exit code", () =>
  assert.throws(() => parse(lines({ type: "turn.failed", error: { message: "usage limit reached" } }), { code: 1 }), (error) => error instanceof AdapterResponseError && /usage limit reached/.test(error.message)));
test("time over, an exit code, no message, a text or an answer out of format are errors", () => {
  assert.throws(() => parse("", { timedOut: true }), AdapterTimeoutError);
  assert.throws(() => parse("not json", { code: 2 }), AdapterOutputError);
  assert.throws(() => parse(""), /no response text/);
  assert.throws(() => parse("cut {"), /not JSON/);
  assert.throws(() => parse(lines(message("done!"))), /response text is not JSON/);
  assert.throws(() => parse(lines(message('{"status":"OK"}'))), /invalid status/);
});
