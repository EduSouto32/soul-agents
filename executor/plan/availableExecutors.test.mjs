import assert from "node:assert/strict";
import { test } from "node:test";
import { availableExecutors } from "./availableExecutors.mjs";

test("OpenCode only counts where it is installed, and no one repeats", () => {
  const all = availableExecutors({ opencode: true });
  assert.ok(all.includes("opencode") && all.includes("gemini"));
  assert.equal(new Set(all).size, all.length);
  assert.deepEqual(availableExecutors({ opencode: false }), all.filter((name) => name !== "opencode"));
});
