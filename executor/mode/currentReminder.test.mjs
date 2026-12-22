import assert from "node:assert/strict";
import { test } from "node:test";
import { inTemporaryFolder } from "../folderForTest.mjs";
import { changeMode } from "./changeMode.mjs";
import { currentReminder } from "./currentReminder.mjs";
import { readModes, writeModes } from "./modeFile.mjs";
import { GOALS } from "./modes.mjs";

test("silent without a mode, and with one says the goal, the care and the owner's rules", () => inTemporaryFolder(async (folder) => {
  assert.equal(await currentReminder({ folder, home: folder }), null);
  await writeModes(folder, changeMode(await readModes(folder), { word: "careful", project: null, rule: "ask before tests" }));
  const reminder = await currentReminder({ folder, home: folder });
  assert.match(reminder, /mode: balanced, careful/);
  assert.ok(reminder.includes(GOALS.balanced));
  assert.match(reminder, /ask before tests/);
  assert.match(reminder, /still need the owner's OK/);
}));
