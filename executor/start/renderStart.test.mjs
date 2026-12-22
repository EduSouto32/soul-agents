import assert from "node:assert/strict";
import { test } from "node:test";
import { COMMANDS } from "../commands/commands.mjs";
import { SCRIPTS } from "../commands/scripts.mjs";
import { renderStart } from "./renderStart.mjs";

const check = (name, status) => ({ name, status, detail: `about ${name}` });

test("on a new machine: says what is ready, how to fix what is not, and asks what to do", () => {
  const text = renderStart({ checks: [check("Claude", "ok"), check("Gemini", "missing"), check("Codex", "warning")], last: null });
  assert.match(text, /Ready: Claude\nTo fix before running:\n {2}Gemini: about Gemini\n/);
  assert.match(text, /What do you want to do\?\n {2}1\. /);
  assert.doesNotMatch(text, /Codex|Last execution/); // an optional one that is missing is not a problem to fix
});
test("with everything ready and an execution, there is nothing to fix and it shows where the owner stopped", () => {
  const text = renderStart({ checks: [check("Claude", "ok")], last: { objective: "Coupons", status: "running" } });
  assert.match(text, /Last execution here: Coupons \(running\)/);
  assert.doesNotMatch(text, /To fix/);
});
test("with nothing installed it still says so", () => assert.match(renderStart({ checks: [], last: null }), /Ready: nothing yet/));
test("every command it offers exists", () => {
  const offered = [...renderStart({ checks: [], last: null }).matchAll(/^ {2}[2-9]\. .+? {2,}(.+)$/gm)].flatMap(([, commands]) => commands.split(", "));
  assert.ok(offered.length > 5);
  assert.deepEqual(offered.filter((word) => !Object.hasOwn({ ...COMMANDS, ...SCRIPTS }, word)), []);
});
