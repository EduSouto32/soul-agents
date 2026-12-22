// Where each box and arrow of the flowchart goes, in pixels. Pure function.
import { roundedLine } from "../../page/diagram/roundedLine.mjs";

const BOX = Object.freeze({ width: 264, height: 124 });
const QUESTION = Object.freeze({ width: 216, height: 124 });
const RESULT = Object.freeze({ width: 128, height: 44 });
const COLUMN_GAP = 64;
const ROW_GAP = 52;
/** The lanes to the right of the boxes, one for each arrow that skips rows. */
const LANE = 20;
const MARGIN = 12;

/**
 * @param {ReturnType<typeof import("./buildFlow.mjs").buildFlow>} flow
 * @returns {{ width: number, height: number, boxes: Record<string, { left: number, top: number, width: number, height: number }>, arrows: Record<string, { path: string, label: { left: number, top: number } | null }> }}
 */
export function layoutFlow({ nodes, edges }) {
  const boxes = Object.fromEntries(nodes.map((node) => [node.id, boxOf(node)]));
  const columns = Math.max(...nodes.map((node) => node.column)) + 1;
  const right = MARGIN + columns * BOX.width + (columns - 1) * COLUMN_GAP;
  const skipping = edges.filter((edge) => edge.kind === "back" || edge.kind === "finish");
  const arrows = Object.fromEntries(edges.map((edge) => [edge.id, arrowOf(edge, boxes, right + LANE * (skipping.indexOf(edge) + 1))]));
  const last = boxes.result;
  return { width: right + LANE * (skipping.length + 1), height: last.top + last.height + MARGIN, boxes, arrows };
}

function boxOf({ kind, row, column }) {
  const size = kind === "question" ? QUESTION : kind === "result" ? RESULT : BOX;
  const center = MARGIN + BOX.width / 2 + column * (BOX.width + COLUMN_GAP);
  return { left: center - size.width / 2, top: MARGIN + row * (BOX.height + ROW_GAP), ...size };
}

function arrowOf({ from, to, kind }, boxes, lane) {
  const start = boxes[from];
  const end = boxes[to];
  const [startX, endX] = [start, end].map((box) => box.left + box.width / 2);
  const [startMiddle, endMiddle] = [start, end].map((box) => box.top + box.height / 2);
  const bottom = start.top + start.height;
  if (kind === "yes" || kind === "chain") {
    const label = kind === "yes" ? { left: start.left + start.width + 8, top: startMiddle - 24 } : null;
    return { path: roundedLine([[start.left + start.width, startMiddle], [end.left, endMiddle]]), label };
  }
  if (kind === "rejoin") {
    const between = end.top - ROW_GAP / 2;
    return { path: roundedLine([[startX, bottom], [startX, between], [endX, between], [endX, end.top]]), label: null };
  }
  if (kind === "back" || kind === "finish") {
    // Out by the side, along its own lane, and into the right side of the target: nothing else is on that row.
    return { path: roundedLine([[start.left + start.width, startMiddle], [lane, startMiddle], [lane, endMiddle], [end.left + end.width, endMiddle]]), label: null };
  }
  return { path: roundedLine([[startX, bottom], [endX, end.top]]), label: kind === "no" ? { left: startX + 8, top: bottom + 2 } : null };
}
