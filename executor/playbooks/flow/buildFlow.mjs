// A playbook as a flowchart: a main column, and a branch to the right for each phase with a condition. Pure function.
// It also runs in the browser: these files take no import that the page cannot inline (see inlineModules.mjs).

/**
 * @typedef {{ id: string, kind: "phase" | "question" | "result", row: number, column: number, phase?: number, text?: string }} FlowNode phase: its index in the playbook
 * @typedef {{ id: string, from: string, to: string, kind: "next" | "yes" | "no" | "chain" | "rejoin" | "finish" | "back" }} FlowEdge
 * @param {import("../validatePlaybooks.mjs").Phase[]} phases
 * @returns {{ nodes: FlowNode[], edges: FlowEdge[] }}
 */
export function buildFlow(phases) {
  const rows = [];
  phases.forEach((phase, index) => {
    const node = { id: `phase:${phase.id}`, kind: "phase", phase: index };
    if (phase.continues && rows.at(-1)?.branch.length > 0) rows.at(-1).branch.push(node);
    else if (phase.if) rows.push({ main: { id: `question:${phase.id}`, kind: "question", text: phase.if }, branch: [node] });
    else rows.push({ main: node, branch: [] });
  });
  rows.push({ main: { id: "result", kind: "result" }, branch: [] });

  const nodes = rows.flatMap(({ main, branch }, row) => [{ ...main, row, column: 0 }, ...branch.map((node, index) => ({ ...node, row, column: index + 1 }))]);
  const edges = rows.slice(0, -1).flatMap(({ main, branch }, row) => {
    const next = rows[row + 1].main.id;
    if (branch.length === 0) return [edge(main.id, next, "next")];
    const last = branch.at(-1);
    return [
      edge(main.id, next, "no"), edge(main.id, branch[0].id, "yes"),
      ...branch.slice(1).map((node, index) => edge(branch[index].id, node.id, "chain")),
      exitOf(last.id, phases[last.phase].then, next),
    ];
  });
  return { nodes, edges };
}

function exitOf(from, then, next) {
  if (then === undefined || (then === "done" && next === "result")) return edge(from, next, "rejoin");
  return then === "done" ? edge(from, "result", "finish") : edge(from, `phase:${then}`, "back");
}

const edge = (from, to, kind) => ({ id: `${from}>${to}`, from, to, kind });
