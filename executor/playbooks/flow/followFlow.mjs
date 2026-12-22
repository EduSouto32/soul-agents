// The path the work takes, given the answer to each question. Pure function.

/**
 * Going back is followed once: the repair is supposed to work, and the path goes on from the question.
 * @param {ReturnType<typeof import("./buildFlow.mjs").buildFlow>} flow @param {Set<string>} yes the ids of the questions answered yes
 * @returns {Set<string>} the ids of the nodes and edges on the path
 */
export function followFlow({ nodes, edges }, yes) {
  const path = new Set();
  const leaving = (id, ...kinds) => edges.find((edge) => edge.from === id && kinds.includes(edge.kind));
  let current = nodes[0].id;
  while (current !== "result") {
    path.add(current);
    const straight = leaving(current, "next", "no");
    if (!yes.has(current)) {
      path.add(straight.id);
      current = straight.to;
      continue;
    }
    let step = leaving(current, "yes");
    while (step.kind === "yes" || step.kind === "chain") {
      path.add(step.id).add(step.to);
      step = leaving(step.to, "chain", "rejoin", "finish", "back");
    }
    path.add(step.id);
    if (step.kind === "back") path.add(straight.id);
    current = step.kind === "back" ? straight.to : step.to;
  }
  return path.add("result");
}
