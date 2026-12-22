import assert from "node:assert/strict";
import { test } from "node:test";
import { averageCosts } from "./averageCosts.mjs";

test("averages per executor, without the calls that reported no cost", () => {
  const call = (executor, costUsd) => ({ executor, usage: costUsd === null ? null : { costUsd } });
  assert.deepEqual(averageCosts([call("a", 1), call("a", 3), call("a", null), call("b", null)]), { a: { costUsd: 2, calls: 2 } });
});
