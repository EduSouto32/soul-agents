import assert from "node:assert/strict";
import { test } from "node:test";
import { buildReport } from "./buildReport.mjs";
import { recordForTest } from "./reportForTest.mjs";
import { reportPage } from "./reportPage.mjs";

const page = (changes, data = {}) => reportPage(buildReport({ record: recordForTest(changes), running: false, budget: null, marks: {}, journal: [], ...data }));

test("one mark per call, with its detail readable without the mouse", () => {
  const html = page();
  assert.equal(html.match(/class="call /g).length, 4);
  assert.match(html, /aria-label="a: review by reviewer, attempt 1/);
});
test("what an AI or the owner wrote never becomes markup", () => {
  const html = page({ objective: "<img src=x onerror=alert(1)>" }, { journal: [{ instant: "2026-01-01T00:00:00Z", kind: "note", text: "<script>x</script>" }] });
  assert.ok(!html.includes("<img"));
  assert.ok(!html.includes("<script>x"));
});
test("without calls it says so and still opens", () => assert.match(page({ calls: undefined }), /No call to an AI was recorded/));
