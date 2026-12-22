import assert from "node:assert/strict";
import path from "node:path";
import { readdir } from "node:fs/promises";
import { after, test } from "node:test";
import { writeBudget } from "../control/budgetFile.mjs";
import { requestStop } from "../control/stopRequest.mjs";
import { createFakeAdapter, createFakeReviewer, createRepositoryWithCheck, readerPart, testPlan, verdict, writerPart } from "./executionForTest.mjs";
import { readRecord } from "./readRecord.mjs";
import { resumeExecution } from "./resumeExecution.mjs";
import { runPlan } from "./runPlan.mjs";

const repos = [];
after(() => Promise.all(repos.map((repo) => repo.clean())));
const usage = { costUsd: 1, tokens: null };

async function prepare(script) {
  const repo = await createRepositoryWithCheck();
  repos.push(repo);
  const { adapter, state } = createFakeAdapter(script);
  const { reviewer } = createFakeReviewer([(_request, { onUsage }) => { onUsage({ costUsd: 0.25, tokens: null }); return verdict("PASSED"); }]);
  const common = { repoRoot: repo.root, tempFolder: repo.tempFolder, executionsFolder: repo.executionsFolder, readQuota: async () => "normal" };
  const adapters = { gemini: adapter, implementer: adapter };
  return {
    repo, state,
    run: (parts, options) => runPlan({ plan: testPlan(parts), adapters, reviewer, base: "main", ...common, ...options }),
    resume: (id) => resumeExecution({ id, mount: async () => ({ adapters, reviewer }), ...common }),
  };
}

test("the record keeps every call, the review included", async () => {
  const { run } = await prepare({ a: { files: { "a/x.txt": "1" }, usage } });
  const { status, executionFolder } = await run([writerPart("a", { review: true })]);
  assert.equal(status, "completed");
  const { calls } = await readRecord(executionFolder);
  assert.deepEqual(calls.map(({ part, executor, step, attempt, usage: spent }) => [part, executor, step, attempt, spent.costUsd]), [["a", "gemini", "work", 1, 1], ["a", "reviewer", "review", 1, 0.25]]);
});

test("the budget stops before the next wave, and a bigger one lets the resume finish", async () => {
  const { run, resume, state } = await prepare({ a: { usage }, b: { usage } });
  const first = await run([readerPart("a"), readerPart("b", { dependsOn: ["a"] })], { budget: { maxCostUsd: 1 } });
  assert.deepEqual([first.status, first.code], ["stopped-by-budget", 4]);
  const { parts } = await readRecord(first.executionFolder);
  assert.deepEqual(parts.map((part) => part.state), ["done", "pending"]);
  assert.match(parts[1].summary, /budget reached/);
  await writeBudget(first.executionFolder, { maxCostUsd: 5 });
  assert.equal((await resume(first.id)).status, "completed");
  assert.deepEqual(state.calls, ["a", "b"]);
  assert.equal((await readRecord(first.executionFolder)).calls.length, 2);
});

test("within a wave, only as many parts start as the calls allow", async () => {
  const { run, state } = await prepare({});
  const { status } = await run([readerPart("a"), readerPart("b"), readerPart("c")], { budget: { maxCalls: 2 } });
  assert.equal(status, "stopped-by-budget");
  assert.equal(state.calls.length, 2);
});

test("an invalid budget is refused before anything is created", async () => {
  const { run, repo } = await prepare({});
  await assert.rejects(run([readerPart("a")], { budget: { maxCalls: 0 } }), /invalid budget/);
  await assert.rejects(readdir(repo.executionsFolder), { code: "ENOENT" });
});

test("the stop request kills the part, closes the record with the reason, and does not hold the resume", async () => {
  const script = { a: { wait: 60_000 } };
  const { run, resume, repo } = await prepare(script);
  const running = run([readerPart("a")], {
    warn: async (line) => { if (line === "a: running") await requestStop(path.join(repo.executionsFolder, (await readdir(repo.executionsFolder))[0]), new Date()); },
  });
  const { status, reason, id } = await running;
  assert.deepEqual([status, reason], ["interrupted", "stopped by the owner"]);
  delete script.a.wait;
  assert.equal((await resume(id)).status, "completed");
});
