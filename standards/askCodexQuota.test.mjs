import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import { test } from "node:test";
import { askCodexQuota } from "./askCodexQuota.mjs";

const playing = (script) => (_command, _args, options) => spawn(process.execPath, ["-e", script], options);
const SERVER = `require("readline").createInterface({ input: process.stdin }).on("line", (line) => {
  const { id, method } = JSON.parse(line);
  if (method === "initialize") console.log("a warning\\n" + JSON.stringify({ id, result: {} }));
  if (method === "account/rateLimits/read") console.log(JSON.stringify({ id, result: { rateLimits: { primary: { usedPercent: 7, windowDurationMins: 300 } } } }));
});`;

test("follows the protocol up to the limits", async () => assert.deepEqual(await askCodexQuota({ start: playing(SERVER) }), { windows: [{ name: "5h", used: 7 }], reached: false }));
test("without codex, without an answer in time or with a server that leaves, the quota is unknown", async () => {
  assert.deepEqual(await Promise.all([
    askCodexQuota({ start: (_command, _args, options) => spawn("soul-agents-does-not-exist", [], options) }),
    askCodexQuota({ start: playing("setInterval(() => {}, 1000)"), timeoutMs: 300 }),
    askCodexQuota({ start: playing("process.exit(1)") }),
  ]), [null, null, null]);
});
