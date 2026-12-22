import assert from "node:assert/strict";
import { test } from "node:test";
import { currentPlaybook } from "./currentPlaybook.mjs";

const note = { kind: "note", text: "x" };

test("starts with the plan's and follows the last switch, also to freeform", () => {
  assert.equal(currentPlaybook({}, []), null);
  assert.equal(currentPlaybook({ playbook: "cascade" }, [note]), "cascade");
  assert.equal(currentPlaybook({ playbook: "cascade" }, [{ playbook: "direct" }, note]), "direct");
  assert.equal(currentPlaybook({ playbook: "cascade" }, [{ playbook: "direct" }, { playbook: null }]), null);
});
