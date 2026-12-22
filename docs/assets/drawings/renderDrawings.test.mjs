import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { renderDrawings } from "./renderDrawings.mjs";

test("the drawings in the repository are the ones the scripts draw (writeDrawings.mjs writes them)", () => {
  for (const { file, svg } of renderDrawings()) assert.ok(readFileSync(new URL(file, import.meta.url), "utf8").replaceAll("\r\n", "\n") === svg, file);
});
