import assert from "node:assert/strict";
import { test } from "node:test";
import vm from "node:vm";
import { boardPage } from "./boardPage.mjs";

const board = (changes) => ({ title: "</script><b>x", situation: "s", live: false, facts: [], warnings: [], waves: [], final: { check: "c", state: null }, ...changes });

test("a text of the plan cannot leave its place in the page", () => assert.ok(!boardPage(board()).includes("</script><b>")));
test("only a live page may ask its server", () => {
  assert.doesNotMatch(boardPage(board()), /connect-src/);
  assert.match(boardPage(board({ live: true })), /connect-src 'self'/);
});
test("the modules together are a valid script", () => {
  const script = boardPage(board()).match(/<script type="module">\n([\s\S]*)<\/script>/)[1];
  assert.doesNotThrow(() => new vm.Script(script));
});
