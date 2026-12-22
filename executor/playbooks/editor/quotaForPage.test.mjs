import assert from "node:assert/strict";
import { test } from "node:test";
import { quotaForPage } from "./quotaForPage.mjs";

test("the readings come without the account's name", () => {
  const page = quotaForPage("Claude (someone@example.com): 5h 31%, week 17%\nGemini: 5h 0%, week 0%\nDecision: normal — go on\n");
  assert.deepEqual(page, { decision: "normal", readings: ["Claude 5h 31%, week 17%", "Gemini 5h 0%, week 0%"] });
});
test("shows Codex, and drops its limit where it changes nothing on the page", () => {
  const page = quotaForPage("Codex: 30d 90%\nDecision: normal+codex-at-limit — go on\n");
  assert.deepEqual(page, { decision: "normal", readings: ["Codex 30d 90%"] });
  assert.equal(quotaForPage("Decision: gemini-at-limit+codex-at-limit — x\n").decision, "gemini-at-limit+codex-at-limit");
});
test("an unknown output is an error, not a normal quota", () => assert.throws(() => quotaForPage("nothing"), /no known decision/));
