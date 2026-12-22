import assert from "node:assert/strict";
import { test } from "node:test";
import { editorPage } from "./editorPage.mjs";

test("a text of a playbook cannot close the script it travels in", () => {
  const html = editorPage({ bundled: { x: { name: "</script><b>" } }, own: {}, routes: {}, quota: null });
  assert.ok(!html.includes("</script><b>"));
  assert.deepEqual(JSON.parse(html.split('id="data">')[1].split("</script>")[0]).bundled.x.name, "</script><b>");
});
