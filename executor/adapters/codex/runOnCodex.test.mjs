import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import { mkdir, readFile, realpath } from "node:fs/promises";
import path from "node:path";
import { test } from "node:test";
import { inTemporaryFolder } from "../../folderForTest.mjs";
import { AdapterRecordInsideFolderError } from "../shared/adapterErrors.mjs";
import { runOnCodex } from "./runOnCodex.mjs";

const stdout = [
  { type: "item.completed", item: { type: "agent_message", text: '{"status":"DONE","summary":"ok","pending":""}' } },
  { type: "turn.completed", usage: { input_tokens: 100, cached_input_tokens: 40, output_tokens: 5 } },
].map((event) => JSON.stringify(event)).join("\n");
const part = (role) => ({ role, task: "Do it.", done: "Done.", files: ["src/"] });

const inPart = (body) => inTemporaryFolder(async (root) => {
  const folder = path.join(root, "part");
  await mkdir(folder);
  await body({ folder, logFile: path.join(root, "x.log") });
});

test("sends the task through stdin, asks for the schema and reports the tokens", () => inPart(async (options) => {
  let request;
  let usage;
  const result = await runOnCodex(part("front"), { ...options, processRunner: async (received) => { request = received; return { code: 0, timedOut: false, stdout }; }, onUsage: (reported) => { usage = reported; } });
  assert.deepEqual([result.mode, result.status, result.unrequestedFiles], ["implement", "DONE", []]);
  assert.match(request.input, /Do it\.[\s\S]*src\//);
  assert.ok(!request.args.join(" ").includes("Do it."));
  assert.equal(JSON.parse(await readFile(`${options.logFile}.schema.json`, "utf8")).type, "object");
  assert.deepEqual(usage, { costUsd: null, tokens: { input: 60, cacheRead: 40, cacheWrite: 0, output: 5 } });
}));
test("its commands get a temporary folder of their own, which goes away also when it fails", () => inPart(async (options) => {
  let temporary;
  const processRunner = async ({ env }) => {
    temporary = env.TEMP;
    assert.ok(existsSync(temporary) && env.TMP === temporary && env.TMPDIR === temporary && env.KEPT === "1");
    assert.equal(temporary, await realpath(temporary)); // the sandbox refuses the short form of Windows
    throw new Error("did not start");
  };
  await assert.rejects(runOnCodex(part("front"), { ...options, processRunner, baseEnv: { KEPT: "1" } }), /did not start/);
  assert.equal(existsSync(temporary), false);
}));
test("in read mode, what changed without being asked goes in the result and in the error", () => inPart(async (options) => {
  const statuses = () => { const answers = ["", "?? new.txt\0"]; return async () => answers.shift(); };
  const run = (output) => runOnCodex(part("explore"), { ...options, readStatus: statuses(), processRunner: async () => output });
  assert.equal((await run({ code: 0, timedOut: false, stdout })).unrequestedFiles.length, 1);
  await assert.rejects(run({ code: 1, timedOut: false, stdout: "" }), (error) => error.unrequestedFiles.length === 1);
}));
test("a record inside the part's folder is refused", () => inPart(({ folder }) =>
  assert.rejects(runOnCodex(part("front"), { folder, logFile: path.join(folder, "x.log") }), AdapterRecordInsideFolderError)));
