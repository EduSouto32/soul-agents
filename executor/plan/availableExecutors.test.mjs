import assert from "node:assert/strict";
import { test } from "node:test";
import { availableExecutors } from "./availableExecutors.mjs";

test("OpenCode and Codex only count where they are ready, and no one repeats", () => {
  const all = availableExecutors({ opencode: true, codex: true });
  assert.ok(all.includes("opencode") && all.includes("codex") && all.includes("gemini"));
  assert.equal(new Set(all).size, all.length);
  assert.deepEqual(availableExecutors({ opencode: false, codex: false }), all.filter((name) => !["opencode", "codex"].includes(name)));
});
