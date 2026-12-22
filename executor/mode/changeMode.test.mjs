import assert from "node:assert/strict";
import { test } from "node:test";
import { changeMode, effectiveMode } from "./changeMode.mjs";

const NONE = { everywhere: null, projects: {} };
const run = (...changes) => changes.reduce(changeMode, NONE);

test("off by default, and a project's mode does not reach another", () => {
  assert.equal(effectiveMode(NONE, "p"), null);
  const modes = run({ word: "save", project: "p" });
  assert.equal(effectiveMode(modes, "p").goal, "save");
  assert.equal(effectiveMode(modes, "q"), null);
});
test("on is balanced, or keeps the goal already chosen", () => {
  assert.equal(effectiveMode(run({ word: "on", project: "p" }), "p").goal, "balanced");
  assert.equal(effectiveMode(run({ word: "max", project: "p" }, { word: "on", project: "p" }), "p").goal, "max");
});
test("careful adds to the goal and survives a change of goal; rules do not repeat", () => {
  const mode = effectiveMode(run({ word: "max", project: "p", rule: "r" }, { word: "careful", project: "p", rule: "r" }, { word: "save", project: "p" }), "p");
  assert.deepEqual(mode, { goal: "save", careful: true, rules: ["r"] });
});
test("off in one project holds against everywhere, and off everywhere forgets all", () => {
  const modes = run({ word: "on", project: null }, { word: "off", project: "p" });
  assert.equal(effectiveMode(modes, "p"), null);
  assert.equal(effectiveMode(modes, null).goal, "balanced");
  assert.deepEqual(changeMode(modes, { word: "off", project: null }), NONE);
  assert.deepEqual(run({ word: "on", project: "p" }, { word: "off", project: "p" }), NONE);
});
