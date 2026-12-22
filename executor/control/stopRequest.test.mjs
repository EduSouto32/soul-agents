import assert from "node:assert/strict";
import { test } from "node:test";
import { inTemporaryFolder } from "../folderForTest.mjs";
import { clearStop, requestStop, watchStop } from "./stopRequest.mjs";

const aborted = (signal) => new Promise((resolve) => signal.addEventListener("abort", resolve, { once: true }));

test("the request aborts who is watching", () => inTemporaryFolder(async (folder) => {
  const stop = watchStop(folder, { pollMs: 5 });
  const keepAlive = setTimeout(() => {}, 10_000); // the watch does not hold the process by itself
  assert.equal(stop.signal.aborted, false);
  await requestStop(folder, new Date(0));
  await aborted(stop.signal);
  clearTimeout(keepAlive);
}));

test("a cleared request no longer stops anyone, and clearing with no request is fine", () => inTemporaryFolder(async (folder) => {
  await requestStop(folder, new Date(0));
  await clearStop(folder);
  await clearStop(folder);
  const stop = watchStop(folder, { pollMs: 5 });
  await new Promise((resolve) => setTimeout(resolve, 60));
  stop.close();
  assert.equal(stop.signal.aborted, false);
}));
