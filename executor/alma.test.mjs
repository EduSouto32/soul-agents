// The commands from end to end, as the owner calls them, on a repository with one execution written by hand.
import assert from "node:assert/strict";
import { execFile } from "node:child_process";
import { access, readFile, realpath, writeFile } from "node:fs/promises";
import path from "node:path";
import { after, before, test } from "node:test";
import { fileURLToPath } from "node:url";
import { SCRIPTS } from "./commands/scripts.mjs";
import { STOP_FILE } from "./control/stopRequest.mjs";
import { executionsFolder } from "./execution/executionsFolder.mjs";
import { lockExecution } from "./execution/lockExecution.mjs";
import { writeRecord } from "./execution/writeRecord.mjs";
import { recordForTest } from "./report/reportForTest.mjs";
import { createRepositoryForTest } from "./worktrees/repositoryForTest.mjs";

const ALMA = fileURLToPath(new URL("./alma.mjs", import.meta.url));
let repo;
let executions;

function alma(...args) {
  return new Promise((resolve) => {
    execFile(process.execPath, [ALMA, ...args], { cwd: repo.root, env: { ...process.env, SOUL_AGENTS_HOME: path.join(repo.tempFolder, "owner") } }, (error, stdout, stderr) => resolve({ code: error?.code ?? 0, stdout, stderr }));
  });
}
async function write(id, changes) {
  const folder = path.join(executions, id);
  await writeRecord(folder, recordForTest({ id, ...changes }));
  return folder;
}
const exists = (file) => access(file).then(() => true, () => false);

before(async () => {
  repo = await createRepositoryForTest();
  executions = executionsFolder(await realpath(repo.root));
});
after(() => repo.clean());

test("without a command it welcomes, also where there is no execution yet", async () => {
  const { code, stdout } = await alma();
  assert.equal(code, 0);
  assert.match(stdout, /What do you want to do\?/);
  assert.doesNotMatch(stdout, /Last execution/);
});

test("without executions, status refuses and list says so", async () => {
  const { code, stderr } = await alma("status");
  assert.equal(code, 2);
  assert.match(stderr, /no executions/);
  assert.match((await alma("list")).stdout, /No executions/);
});

test("status and report act on the most recent execution, or on the one named", async () => {
  await write("20260101-000000-aaaaaa", { objective: "Old." });
  await write("20260102-000000-bbbbbb", { objective: "New." });
  assert.match((await alma("status")).stdout, /New\./);
  assert.match((await alma("start")).stdout, /Last execution here: New\./);
  assert.match((await alma("report", "20260101-000000-aaaaaa")).stdout, /Old\./);
  assert.equal(JSON.parse((await alma("report", "--json")).stdout).total.calls, 4);
});

test("mark shows up in the report, and a part outside the execution is refused", async () => {
  assert.equal((await alma("mark", "a", "used", "--why", "merged")).code, 0);
  assert.match((await alma("report")).stdout, /a was marked used: merged/);
  assert.equal((await alma("mark", "zzz", "used")).code, 2);
});

test("budget changes one limit without losing the other, and clear removes both", async () => {
  await alma("budget", "--max-calls", "9");
  assert.match((await alma("budget", "--max-cost-usd", "3")).stdout, /4 of 9 calls, \$1\.75 of \$3\.00/);
  assert.equal((await alma("budget", "--max-calls", "zero")).code, 2);
  assert.match((await alma("budget", "--clear")).stdout, /none/);
});

test("stop refuses an execution that is not running, and asks the one that is", async () => {
  const folder = path.join(executions, "20260102-000000-bbbbbb");
  assert.equal((await alma("stop")).code, 2);
  assert.equal(await exists(path.join(folder, STOP_FILE)), false);
  const lock = await lockExecution(folder);
  try {
    assert.equal((await alma("stop")).code, 0);
    assert.equal(await exists(path.join(folder, STOP_FILE)), true);
    assert.match((await alma("status")).stdout, /: running/);
  } finally {
    await lock.release();
  }
});

test("clean only shows without --yes, and with it deletes only the old promoted one", async () => {
  const old = await write("20250101-000000-cccccc", { status: "completed", promotion: { branch: "x", instant: "2025-01-01T00:00:00Z" } });
  assert.match((await alma("clean")).stdout, /delete  20250101-000000-cccccc[\s\S]*Nothing was deleted/);
  assert.equal(await exists(old), true);
  assert.match((await alma("clean", "--yes")).stdout, /deleted 20250101-000000-cccccc/);
  assert.equal(await exists(old), false);
  assert.equal(await exists(path.join(executions, "20260101-000000-aaaaaa")), true);
  assert.equal((await alma("clean", "--older-than", "-1")).code, 2);
});

test("wrong usage is code 2, and a script keeps its own exit code", async () => {
  assert.equal((await alma("bogus")).code, 2);
  assert.equal((await alma("list", "extra")).code, 2);
  assert.equal((await alma("report", "--bogus")).code, 2);
  assert.equal((await alma("validate", "missing.json")).code, await directCode(SCRIPTS.validate.file, "missing.json"));
});

test("help lists every script, and every script exists", async () => {
  const { stdout } = await alma("help");
  for (const { file, usage } of Object.values(SCRIPTS)) {
    assert.ok(stdout.includes(usage));
    await readFile(new URL(`../${file}`, import.meta.url));
  }
});

const directCode = (file, ...args) => new Promise((resolve) => {
  execFile(process.execPath, [fileURLToPath(new URL(`../${file}`, import.meta.url)), ...args], { cwd: repo.root }, (error) => resolve(error?.code ?? 0));
});

test("use holds the choice for the next commands, and list marks it", async () => {
  await alma("use", "20260101-000000-aaaaaa");
  assert.match((await alma("status")).stdout, /Old\./);
  assert.match((await alma("list")).stdout, /^\* 20260101-000000-aaaaaa/m);
  await alma("use", "20260102-000000-bbbbbb");
  assert.match((await alma("status")).stdout, /New\./);
});

test("note, switch and freeform show up in the report", async () => {
  await alma("note", "keep the old endpoint");
  assert.match((await alma("switch", "cascade", "--why", "simple change")).stdout, /follows the playbook cascade[\s\S]*try-light/);
  assert.match((await alma("status")).stdout, /Playbook: cascade/);
  await alma("freeform");
  const { stdout } = await alma("report");
  assert.match(stdout, /note: keep the old endpoint/);
  assert.match(stdout, /switch: to cascade: simple change/);
  assert.match(stdout, /Playbook:\*\* none/);
  assert.equal((await alma("switch", "nope")).code, 2);
});

test("wait returns at once when nothing runs, and refuses a bad limit", async () => {
  assert.match((await alma("wait")).stdout, /New\./);
  assert.equal((await alma("wait", "--minutes", "0")).code, 2);
});

test("report --html writes the page next to the record", async () => {
  assert.match((await alma("report", "--html", "--no-open")).stdout, /Written to .*report\.html/);
  assert.match(await readFile(path.join(executions, "20260102-000000-bbbbbb", "report.html"), "utf8"), /<h1>New\.<\/h1>/);
});

test("dry-run --html draws the plan without starting it", async () => {
  const { code, stdout } = await alma("dry-run", fileURLToPath(new URL("./plan/example.json", import.meta.url)), "--html", "--no-open");
  assert.equal(code, 0);
  const html = await readFile(stdout.match(/Written to (.+)/)[1].trim(), "utf8");
  assert.match(html, /nothing was started/);
  assert.doesNotMatch(html, /connect-src/);
});

test("watch refuses an execution that is not running", async () => {
  const { code, stderr } = await alma("watch", "--no-open");
  assert.equal(code, 2);
  assert.match(stderr, /not running/);
});

test("mode is off until the owner turns it on, and off again after", async () => {
  assert.match((await alma("mode")).stdout, /Mode: off/);
  assert.match((await alma("mode", "save")).stdout, /Alma mode: save/);
  assert.match((await alma("mode")).stdout, /Alma mode: save/);
  assert.match((await alma("mode", "off")).stdout, /Mode: off/);
  assert.equal((await alma("mode", "turbo")).code, 2);
});

test("policy keeps the limits, and clear removes them", async () => {
  await alma("policy", "--max-calls", "7");
  assert.match((await alma("policy", "--max-parallel", "2")).stdout, /Calls per run: 7[\s\S]*Parts at once: 2/);
  assert.match((await alma("policy", "--clear")).stdout, /Calls per run: no limit/);
});

test("scaffold writes a plan to fill in, never over a file, and dry-run refuses it unfilled", async () => {
  assert.equal((await alma("scaffold", "cascade", "--to", "plan.json")).code, 0);
  assert.equal((await alma("scaffold", "cascade", "--to", "plan.json")).code, 2);
  const { code, stderr } = await alma("dry-run", "plan.json");
  assert.equal(code, 2);
  assert.match(stderr, /write the task/);
});

test("skip and add refuse, with the reason, what they cannot change", async () => {
  await writeFile(path.join(repo.root, "parts.json"), "[]");
  assert.match((await alma("add", "parts.json")).stderr, /no parts/);
  assert.match((await alma("skip", "a")).stderr, /no plan\.json/);
});
