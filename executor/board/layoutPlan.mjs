// Where each part, arrow and wave label of a plan goes, in pixels: one row per wave, and the final check at the end. Pure function.
import { roundedLine } from "../page/diagram/roundedLine.mjs";

export const FINAL = "final check";
const BOX = Object.freeze({ width: 268, height: 148 });
const FINAL_HEIGHT = 64;
const LABELS = 72;
const COLUMN_GAP = 36;
const ROW_GAP = 56;
const MARGIN = 6;

/**
 * @param {{ id: string, dependsOn: string[] }[][]} waves
 * @returns {{ width: number, height: number, boxes: Record<string, { left: number, top: number, width: number, height: number }>, arrows: { from: string, to: string, path: string }[], rows: number[] }} rows: the top of each wave
 */
export function layoutPlan(waves) {
  const topOf = (row) => MARGIN + row * (BOX.height + ROW_GAP);
  const places = new Map(waves.flatMap((wave, row) => wave.map(({ id }, column) => [id, { row, column }])));
  places.set(FINAL, { row: waves.length, column: 0 });
  const boxes = Object.fromEntries([...places].map(([id, { row, column }]) => [id, { left: LABELS + column * (BOX.width + COLUMN_GAP), top: topOf(row), ...BOX, ...(id === FINAL && { height: FINAL_HEIGHT }) }]));

  const parts = waves.flat();
  const awaited = new Set(parts.flatMap((part) => part.dependsOn));
  const links = [...parts.flatMap(({ id, dependsOn }) => dependsOn.map((from) => ({ from, to: id }))), ...parts.filter(({ id }) => !awaited.has(id)).map(({ id }) => ({ from: id, to: FINAL }))];
  const columns = Math.max(...waves.map((wave) => wave.length));
  return {
    width: LABELS + columns * (BOX.width + COLUMN_GAP) - COLUMN_GAP + MARGIN,
    height: topOf(waves.length) + FINAL_HEIGHT + MARGIN,
    boxes,
    arrows: links.map(({ from, to }) => ({ from, to, path: roundedLine(route(boxes[from], boxes[to], places.get(to).row - places.get(from).row)) })),
    rows: waves.map((_, row) => topOf(row)),
  };
}

/** An arrow only turns in the space between rows; one that skips a wave goes down beside its column, never over a box. */
function route(start, end, rowsDown) {
  const [startX, endX] = [start, end].map((box) => box.left + box.width / 2);
  const [below, above] = [start.top + start.height + ROW_GAP / 2, end.top - ROW_GAP / 2];
  const beside = end.left - COLUMN_GAP / 2;
  const middle = rowsDown === 1 ? [[startX, below], [endX, below]] : [[startX, below], [beside, below], [beside, above], [endX, above]];
  return [[startX, start.top + start.height], ...middle, [endX, end.top]];
}
