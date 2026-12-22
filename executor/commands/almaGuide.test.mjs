// docs/alma.md is the reference of the commands: a new one has to be there.
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { GOALS } from "../mode/modes.mjs";
import { COMMANDS } from "./commands.mjs";
import { SCRIPTS } from "./scripts.mjs";

const read = (file) => readFileSync(new URL(`../../${file}`, import.meta.url), "utf8");
const guide = read("docs/alma.md");
const startsRow = (word) => new RegExp(`^\\| \`${word}[ \`]`, "m").test(guide);

test("the guide has a row for every command", () => assert.deepEqual(Object.keys({ ...COMMANDS, ...SCRIPTS }).filter((word) => !startsRow(word)), []));
test("the guide has a row for every playbook and every mode", () => {
  const { playbooks } = JSON.parse(read("executor/playbooks/playbooks.json"));
  assert.deepEqual([...Object.keys(playbooks), ...Object.keys(GOALS)].filter((word) => !startsRow(word)), []);
});
test("the skill's hint offers every command", () => {
  const hint = read("skills/alma/SKILL.md").match(/^argument-hint: "(.+)"/m)[1].split(" | ");
  assert.deepEqual(Object.keys({ ...COMMANDS, ...SCRIPTS }).filter((word) => !hint.includes(word) && !["mode", "doctor"].includes(word)), []);
});
