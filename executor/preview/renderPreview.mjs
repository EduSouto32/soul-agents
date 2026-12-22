// The preview of a run as text. Pure function.
import { describeCalls, describeCost } from "./previewTexts.mjs";

/** @param {ReturnType<typeof import("./buildPreview.mjs").buildPreview>} preview @param {{ decision: string, budget: string, warnings: string[] }} context */
export function renderPreview({ waves, calls, cost }, { decision, budget, warnings }) {
  return [
    ...waves.flatMap((wave, index) => [`Wave ${index + 1}`, ...wave.map(renderPart)]),
    "",
    `Calls: ${describeCalls(calls)}`, `Cost: ${describeCost(cost)}`,
    `Quota: ${decision}`, `Budget: ${budget}`,
    ...warnings.map((warning) => `Warning: ${warning}`),
    "Nothing was started.",
  ].join("\n");
}

const renderPart = ({ id, role, review, executor, model, switchReason, wait }) =>
  `  ${id} (${role}${review ? ", reviewed" : ""}): ${wait ? `waits: ${wait}` : `${executor} on ${model}${switchReason ? `; ${switchReason}` : ""}`}`;
