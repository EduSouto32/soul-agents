// docs/alma.md is the reference of the commands, and the README lists them in English and in Portuguese: a new one has to be in all.
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { GOALS } from "../mode/modes.mjs";
import { validatePlan } from "../plan/validatePlan.mjs";
import { COMMANDS } from "./commands.mjs";
import { SCRIPTS } from "./scripts.mjs";

const read = (file) => readFileSync(new URL(`../../${file}`, import.meta.url), "utf8");
const guide = read("docs/alma.md");
const startsRow = (word, text = guide) => new RegExp(`^\\| \`${word}[ \`]`, "m").test(text);

test("the guide has a row for every command", () => assert.deepEqual(Object.keys({ ...COMMANDS, ...SCRIPTS }).filter((word) => !startsRow(word)), []));
test("the guide has a row for every playbook and every mode", () => {
  const { playbooks } = JSON.parse(read("executor/playbooks/playbooks.json"));
  assert.deepEqual([...Object.keys(playbooks), ...Object.keys(GOALS)].filter((word) => !startsRow(word)), []);
});
test("the skill's hint offers every command", () => {
  const hint = read("skills/alma/SKILL.md").match(/^argument-hint: "(.+)"/m)[1].split(" | ");
  assert.deepEqual(Object.keys({ ...COMMANDS, ...SCRIPTS }).filter((word) => !hint.includes(word) && !["mode", "doctor"].includes(word)), []);
});
test("the README lists every command in both languages", () => {
  const readme = read("README.md");
  for (const [start, end] of [["\n## Alma\n", "\n## Alma em português\n"], ["\n## Alma em português\n", "\n## What is here\n"]]) {
    const section = readme.replaceAll("\r\n", "\n").split(start)[1].split(end)[0];
    assert.deepEqual(Object.keys({ ...COMMANDS, ...SCRIPTS }).filter((word) => !startsRow(word, section)), [], start.trim());
  }
});
test("the plans shown in the README are valid", () => {
  const plans = [...read("README.md").matchAll(/```json\r?\n([\s\S]*?)```/g)].map(([, json]) => JSON.parse(json));
  assert.equal(plans.length, 2);
  for (const plan of plans) assert.deepEqual(validatePlan(plan).errors, []);
});
