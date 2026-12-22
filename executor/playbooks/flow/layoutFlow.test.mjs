import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { buildFlow } from "./buildFlow.mjs";
import { layoutFlow } from "./layoutFlow.mjs";
import { phase } from "./phasesForTest.mjs";

const { playbooks } = JSON.parse(readFileSync(new URL("../playbooks.json", import.meta.url), "utf8"));

for (const [id, { phases }] of Object.entries(playbooks)) {
  test(`${id}: every box is inside the drawing and none covers another`, () => {
    const { width, height, boxes } = layoutFlow(buildFlow(phases));
    const all = Object.entries(boxes);
    for (const [name, box] of all) {
      assert.ok(box.left >= 0 && box.top >= 0 && box.left + box.width <= width && box.top + box.height <= height, name);
      for (const [other, second] of all) {
        const apart = box.left + box.width <= second.left || second.left + second.width <= box.left || box.top + box.height <= second.top || second.top + second.height <= box.top;
        assert.ok(name === other || apart, `${name} covers ${other}`);
      }
    }
  });
}
test("each arrow that skips rows has its own lane", () => {
  const flow = buildFlow([phase("a"), phase("b", { if: "x", then: "a" }), phase("c", { if: "y", then: "a" }), phase("d")]);
  const { arrows } = layoutFlow(flow);
  const lanes = flow.edges.filter((edge) => edge.kind === "back").map((edge) => Math.max(...[...arrows[edge.id].path.matchAll(/([\d.]+),/g)].map((match) => Number(match[1]))));
  assert.equal(new Set(lanes).size, 2);
});
test("no arrow has a broken number", () => {
  for (const { phases } of Object.values(playbooks)) for (const { path } of Object.values(layoutFlow(buildFlow(phases)).arrows)) assert.doesNotMatch(path, /NaN|undefined|Infinity/);
});
