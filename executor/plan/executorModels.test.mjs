import assert from "node:assert/strict";
import { test } from "node:test";
import { readExecutorModels } from "./executorModels.mjs";

test("Gemini reads and writes on different models, and Claude's come from the agents", async () => {
  const modelOf = await readExecutorModels();
  assert.notEqual(modelOf("gemini", "explore"), modelOf("gemini", "front"));
  assert.deepEqual(["implementer", "tester", "reviewer"].map((name) => modelOf(name)), ["sonnet", "haiku", "sonnet"]);
  assert.match(modelOf("codex"), /^gpt-/);
  assert.match(modelOf("opencode"), /^opencode\//);
});
