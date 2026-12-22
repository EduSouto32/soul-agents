import assert from "node:assert/strict";
import { test } from "node:test";
import { escapeHtml, jsonForScript } from "./escapeHtml.mjs";

test("text cannot open a tag nor leave an attribute", () => assert.equal(escapeHtml(`<a b="c" d='e'>&`), "&lt;a b=&quot;c&quot; d=&#39;e&#39;&gt;&amp;"));
test("JSON in a script cannot close it, and reads back the same", () => {
  const text = jsonForScript({ a: "</script>" });
  assert.ok(!text.includes("<"));
  assert.deepEqual(JSON.parse(text), { a: "</script>" });
});
