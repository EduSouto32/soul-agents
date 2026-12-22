// The board of a plan that has not started: who would take each part, and what it should cost. Pure function.
import { describeCalls, describeCost } from "../preview/previewTexts.mjs";
import { formatUsd } from "../report/formatSpend.mjs";

/**
 * What the page draws, whether the plan started or not.
 * @typedef {{ id: string, role: string, task: string, done: string, files: string[], dependsOn: string[], review: boolean, state: string | null, who: string, note: string | null, spend: string | null, summary: string | null, log: string | null }} BoardPart
 * @typedef {{ title: string, situation: string, live: boolean, facts: [string, string][], warnings: string[], waves: BoardPart[][], final: { check: string, state: string | null } }} Board live: it still changes
 * @param {{
 *   plan: import("../plan/validatePlan.mjs").Plan, preview: ReturnType<typeof import("../preview/buildPreview.mjs").buildPreview>,
 *   averages: ReturnType<typeof import("../preview/averageCosts.mjs").averageCosts>, decision: string, budget: string, warnings: string[]
 * }} data
 * @returns {Board}
 */
export function previewBoard({ plan, preview, averages, decision, budget, warnings }) {
  const planned = new Map(plan.parts.map((part) => [part.id, part]));
  return {
    title: plan.objective, situation: "Preview: nothing was started", live: false, warnings,
    facts: [["Calls", describeCalls(preview.calls)], ["Cost", describeCost(preview.cost)], ["Quota", decision], ["Budget", budget]],
    waves: preview.waves.map((wave) => wave.map(({ id, executor, model, switchReason, wait }) => ({
      ...planFields(planned.get(id)), state: null, who: executor ? `${executor} · ${model.split("/").at(-1)}` : "waits", note: wait ?? switchReason,
      spend: averages[executor] ? `about ${formatUsd(averages[executor].costUsd)} per call` : null, summary: null, log: null,
    }))),
    final: { check: plan.check, state: null },
  };
}

/** @param {import("../plan/validatePlan.mjs").Part} part */
export const planFields = ({ id, role, task, done, files = [], dependsOn = [], review = false }) => ({ id, role, task, done, files, dependsOn, review });
