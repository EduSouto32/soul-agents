import assert from "node:assert/strict";
import { test } from "node:test";
import { validatePlan } from "../plan/validatePlan.mjs";
import { PlaybookError } from "./playbookError.mjs";
import { readPlaybooks } from "./playbookFiles.mjs";
import { scaffoldPlan } from "./scaffoldPlan.mjs";

const playbooks = await readPlaybooks("no-such-folder");
const filled = (plan) => ({
  ...plan, objective: "O", check: "npm test",
  parts: plan.parts.map((part) => ({ ...part, task: "T", done: "D", ...(part.files && { files: [`src/${part.id}/`] }) })),
});

test("every playbook with parts gives a plan that is refused empty and valid once filled in", () => {
  for (const [id, playbook] of Object.entries(playbooks)) {
    if (!playbook.phases.some((phase) => phase.who === "parts")) continue;
    const plan = scaffoldPlan(id, playbook);
    assert.equal(validatePlan(plan).valid, false, id);
    assert.deepEqual(validatePlan(filled(plan)).errors, [], id);
  }
});
test("a chained phase makes one wave per part, and the count can be changed", () => {
  assert.equal(validatePlan(filled(scaffoldPlan("plan-execute", playbooks["plan-execute"], 4))).waves.length, 4);
});
test("a part whose task depends on what came before stays out", () => {
  assert.ok(scaffoldPlan("scout-then-build", playbooks["scout-then-build"]).parts.every((part) => part.role === "explore"));
});
test("a playbook the lead does alone has no plan", () => assert.throws(() => scaffoldPlan("direct", playbooks.direct), PlaybookError));
