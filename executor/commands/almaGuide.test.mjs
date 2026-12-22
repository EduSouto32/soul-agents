// docs/alma.md is the reference of the commands, and each README lists them: a new one has to be in all.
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
for (const file of ["README.md", "README.pt-BR.md"]) {
  test(`${file} lists every command and every playbook`, () => {
    const { playbooks } = JSON.parse(read("executor/playbooks/playbooks.json"));
    assert.deepEqual(Object.keys({ ...COMMANDS, ...SCRIPTS, ...playbooks }).filter((word) => !startsRow(word, read(file))), []);
  });
  test(`the plan shown in ${file} is valid`, () => {
    const [, plan] = read(file).match(/```json\r?\n([\s\S]*?)```/);
    assert.deepEqual(validatePlan(JSON.parse(plan)).errors, []);
  });
}
