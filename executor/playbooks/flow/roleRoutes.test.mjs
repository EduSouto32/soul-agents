import assert from "node:assert/strict";
import { test } from "node:test";
import { ROLES } from "../../plan/roles.mjs";
import { roleRoutes, SHOWN_DECISIONS } from "./roleRoutes.mjs";

const routes = roleRoutes((executor) => `vendor/${executor}-model`, ["gemini", "opencode", "implementer", "explorer", "tester"]);

test("every role has an answer for every quota, and an empty one says why", () => {
  assert.deepEqual(Object.keys(routes), [...SHOWN_DECISIONS]);
  for (const byRole of Object.values(routes)) {
    assert.deepEqual(Object.keys(byRole), Object.keys(ROLES));
    for (const { who, note } of Object.values(byRole)) assert.ok(who.length > 0 || note);
  }
});
test("with Gemini at the limit another executor takes its work, with the reason", () => {
  assert.deepEqual(routes.normal.mechanical, { who: ["gemini · gemini-model"], note: null });
  assert.ok(!routes["gemini-at-limit"].mechanical.who.join().includes("gemini"));
  assert.match(routes["gemini-at-limit"].mechanical.note, /Gemini/);
});
test("Codex takes over from Gemini first, and Claude when Codex is at its limit too", () => {
  const withCodex = roleRoutes(() => "model", ["gemini", "opencode", "codex", "implementer", "tester"]);
  assert.deepEqual(withCodex["gemini-at-limit"].front.who, ["codex · model"]);
  assert.deepEqual(withCodex["gemini-at-limit+codex-at-limit"].front.who, ["implementer · model"]);
});
