import assert from "node:assert/strict";
import { test } from "node:test";
import { FINAL, layoutPlan } from "./layoutPlan.mjs";

const part = (id, ...dependsOn) => ({ id, dependsOn });
const WAVES = [[part("a"), part("b")], [part("c", "a")], [part("d", "a", "c"), part("e", "b")]];

test("a wave is a row, and the final check comes after the last one", () => {
  const { boxes, rows } = layoutPlan(WAVES);
  assert.equal(boxes.a.top, boxes.b.top);
  assert.deepEqual(rows, [boxes.a.top, boxes.c.top, boxes.d.top]);
  assert.ok(boxes[FINAL].top > boxes.d.top + boxes.d.height);
});
test("every dependency has an arrow, and what no one waits for goes to the final check", () =>
  assert.deepEqual(layoutPlan(WAVES).arrows.map(({ from, to }) => `${from}>${to}`), ["a>c", "a>d", "c>d", "b>e", `d>${FINAL}`, `e>${FINAL}`]));
test("no arrow crosses a box it does not touch", () => {
  const { arrows, boxes } = layoutPlan(WAVES);
  for (const { from, to, path } of arrows) {
    const points = [...path.matchAll(/([\d.]+),([\d.]+)/g)].map((match) => [Number(match[1]), Number(match[2])]);
    points.slice(1).forEach(([x, y], index) => {
      const [beforeX, beforeY] = points[index];
      for (const [id, box] of Object.entries(boxes)) {
        if (id === from || id === to) continue;
        const inside = Math.max(x, beforeX) > box.left && Math.min(x, beforeX) < box.left + box.width && Math.max(y, beforeY) > box.top && Math.min(y, beforeY) < box.top + box.height;
        assert.ok(!inside, `${from}>${to} crosses ${id}`);
      }
    });
  }
});
test("everything fits in the drawing", () => {
  const { width, height, boxes } = layoutPlan(WAVES);
  for (const box of Object.values(boxes)) assert.ok(box.left + box.width <= width && box.top + box.height <= height);
});
