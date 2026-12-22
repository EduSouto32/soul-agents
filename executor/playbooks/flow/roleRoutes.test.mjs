import assert from "node:assert/strict";
import { test } from "node:test";
import { QUOTA_DECISIONS } from "../../execution/quotaExitDecision.mjs";
import { ROLES } from "../../plan/roles.mjs";
import { roleRoutes } from "./roleRoutes.mjs";

const routes = roleRoutes((executor) => `vendor/${executor}-model`, ["gemini", "opencode", "implementer", "explorer", "tester"]);

test("every role has an answer for every quota, and an empty one says why", () => {
  assert.deepEqual(Object.keys(routes), [...QUOTA_DECISIONS]);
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
