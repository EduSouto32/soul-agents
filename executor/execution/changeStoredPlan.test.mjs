import assert from "node:assert/strict";
import { access } from "node:fs/promises";
import { after, test } from "node:test";
import { addParts, skipParts } from "./changeStoredPlan.mjs";
import { createFakeAdapter, createRepositoryWithCheck, readerPart, testPlan, writerPart } from "./executionForTest.mjs";
import { lockExecution } from "./lockExecution.mjs";
import { readRecord } from "./readRecord.mjs";
import { readStoredPlan } from "./readStoredPlan.mjs";
import { resumeExecution } from "./resumeExecution.mjs";
import { runPlan } from "./runPlan.mjs";
import { writeRecord } from "./writeRecord.mjs";

const repos = [];
after(() => Promise.all(repos.map((repo) => repo.clean())));

async function firstRun(parts, script = {}) {
  const repo = await createRepositoryWithCheck();
  repos.push(repo);
  const { adapter, state } = createFakeAdapter(script);
  const common = { repoRoot: repo.root, tempFolder: repo.tempFolder, executionsFolder: repo.executionsFolder, readQuota: async () => "normal" };
  const adapters = { gemini: adapter, implementer: adapter };
  const { id, executionFolder, status } = await runPlan({ plan: { ...testPlan(parts), playbook: "cascade" }, adapters, base: "main", ...common });
  return {
    status, state, executionFolder,
    skip: (...ids) => skipParts({ executionFolder, repoRoot: repo.root, ids }),
    add: (...added) => addParts({ executionFolder, parts: added }),
    resume: () => resumeExecution({ id, mount: async () => ({ adapters }), ...common }),
    record: () => readRecord(executionFolder),
  };
}

test("skipping the failed part lets the resume finish; its calls and its worktree stay", async () => {
  const run = await firstRun([writerPart("a"), writerPart("b")], { a: { files: { "a/x.txt": "1" } }, b: { throws: new Error("broke") } });
  assert.equal(run.status, "incomplete");
  const { worktrees } = await run.skip("b");
  await access(worktrees[0]);
  assert.equal((await run.resume()).status, "completed");
  const record = await run.record();
  assert.deepEqual(record.parts.map((part) => part.id), ["a"]);
  assert.deepEqual(record.calls.map((call) => call.part).sort(), ["a", "b"]);
  assert.equal(record.playbook, "cascade");
});

test("a finished execution takes a new part, and only it runs in the resume", async () => {
  const run = await firstRun([readerPart("a")]);
  assert.equal(run.status, "completed");
  await run.add(writerPart("b", { dependsOn: ["a"] }));
  assert.equal((await run.record()).status, "incomplete");
  assert.equal((await run.resume()).status, "completed");
  assert.deepEqual(run.state.calls, ["a", "b"]);
});

test("refuses to skip what is ready, what others wait for, what does not exist and the last part", async () => {
  const run = await firstRun([readerPart("a"), readerPart("b"), readerPart("c", { dependsOn: ["b"] })], { b: { throws: new Error("broke") } });
  await assert.rejects(run.skip("a"), /a \(done\)/);
  await assert.rejects(run.skip("b"), /wait for what would be skipped: c/);
  await assert.rejects(run.skip("zzz"), /not in execution/);
  await run.skip("b", "c");
  const alone = await firstRun([readerPart("a")], { a: { throws: new Error("broke") } });
  await assert.rejects(alone.skip("a"), /without parts/);
});

test("an invalid addition changes neither the plan nor the record", async () => {
  const run = await firstRun([readerPart("a")]);
  const before = await run.record();
  await assert.rejects(run.add(readerPart("a")), /repeated id/);
  await assert.rejects(run.add({ id: "x" }), /would not be valid/);
  await assert.rejects(run.add(null), /would not be valid/);
  assert.deepEqual(await run.record(), before);
  await readStoredPlan(run.executionFolder, before);
});

test("refuses while it runs and after it was promoted", async () => {
  const run = await firstRun([readerPart("a")]);
  const lock = await lockExecution(run.executionFolder);
  await assert.rejects(run.add(readerPart("b")), { name: "ExecutionError" });
  await lock.release();
  await writeRecord(run.executionFolder, { ...(await run.record()), promotion: { branch: "main" } });
  await assert.rejects(run.add(readerPart("b")), /already promoted/);
});
