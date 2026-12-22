import assert from "node:assert/strict";
import { test } from "node:test";
import { checkTools } from "./checkTools.mjs";
import { renderChecks } from "./renderChecks.mjs";

const answers = (table) => async (command, args) => {
  const stdout = table[`${command} ${args[0]}`];
  return stdout === undefined ? { found: false, ok: false, stdout: "" } : { found: true, ok: true, stdout };
};
const check = async (table, options) => Object.fromEntries((await checkTools({ run: answers(table), locateOpencode: () => null, nodeVersion: "22.0.0", ...options })).map((item) => [item.name, item]));

test("Claude: logged in, logged out and an answer it does not understand", async () => {
  const status = async (auth) => (await check({ "claude --version": "2.0", "claude auth": auth })).Claude.status;
  assert.deepEqual([await status('{"loggedIn":true,"email":"a@b.c"}'), await status('{"loggedIn":false}'), await status("hm")], ["ok", "missing", "warning"]);
});
test("never shows the account of the login", async () => {
  assert.ok(!JSON.stringify(await check({ "claude --version": "2.0", "claude auth": '{"loggedIn":true,"email":"a@b.c"}' })).includes("a@b.c"));
});
test("what is not installed says what it is for; without OpenCode it still runs", async () => {
  const checks = await check({}, { nodeVersion: "20.1.0" });
  assert.deepEqual(Object.values(checks).map((item) => item.status), ["missing", "missing", "missing", "missing", "warning"]);
  assert.match(renderChecks(Object.values(checks)), /4 to fix before running/);
});
