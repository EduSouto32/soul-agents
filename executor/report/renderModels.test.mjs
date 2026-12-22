import assert from "node:assert/strict";
import { test } from "node:test";
import { renderModels } from "./renderModels.mjs";

const data = { roles: { explore: { executor: "x", backup: "y" } }, modelOf: (name) => `model-${name}`, prices: { asOf: "2026-01-01", source: "http://s", models: { m: { input: 1, output: 2 } } } };

test("shows the backup, and warns only when the prices are old", () => {
  assert.match(renderModels({ ...data, now: new Date("2026-03-02") }), /explore: x on model-x; backup y on model-y[\s\S]*Checked on 2026-01-01\.$/);
  assert.match(renderModels({ ...data, now: new Date("2026-03-03") }), /61 days ago/);
});
