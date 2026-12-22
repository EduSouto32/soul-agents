import assert from "node:assert/strict";
import { test } from "node:test";
import { buildReport } from "./buildReport.mjs";
import { recordForTest } from "./reportForTest.mjs";
import { renderReport } from "./renderReport.mjs";

const build = (changes, data = {}) => buildReport({ record: recordForTest(changes), running: false, budget: null, marks: {}, journal: [], ...data });

test("shows each part with its spend and says that the sum is incomplete", () => {
  const text = renderReport(build());
  assert.match(text, /\| a \| rule \| implementer \| done \| 1 \| 3 \| 3m 15s \| 300 \| \$1\.75 \| - \|/);
  assert.match(text, /\| \*\*total\*\* \| 4 \| 4m 20s \| 400 \| \$1\.75\+ \|/);
  assert.match(text, /1 call reported none/);
});

test("puts in Attention what is not done and who switched, on one line each", () => {
  const text = renderReport(build());
  assert.match(text, /- b \(awaiting-review\): review: FAILED see \| the log; log: b\.log/);
  assert.match(text, /- b ran on implementer: Gemini at the quota limit/);
});

test("without recorded calls it says so instead of showing zeros", () => {
  const text = renderReport(build({ calls: undefined }));
  assert.match(text, /No call to an AI was recorded/);
  assert.doesNotMatch(text, /## Spend/);
});

test("text of the part does not break the table", () => {
  const record = recordForTest();
  record.parts[0].executor = "x|y\nz";
  assert.match(renderReport(buildReport({ record, running: false, budget: null, marks: {}, journal: [] })), /x\\\|y z/);
});
