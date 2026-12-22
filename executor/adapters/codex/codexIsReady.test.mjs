import assert from "node:assert/strict";
import { test } from "node:test";
import { codexIsReady } from "./codexIsReady.mjs";

const answering = (found, ok) => async () => ({ found, ok, stdout: "" });

test("ready is installed and logged in", async () => {
  assert.deepEqual(await Promise.all([[true, true], [true, false], [false, false]].map((answer) => codexIsReady(answering(...answer)))), [true, false, false]);
});
