// Draws a playbook's flowchart: the arrows in SVG, the boxes as buttons over them. Runs in the browser, after the modules of flow/.

/**
 * @param {HTMLElement} container
 * @param {{ phases: object[], yes: Set<string>, whoOf: (phase: object) => { text: string, note: string | null }, onPhase: (index: number) => void, onQuestion: (id: string) => void }} options
 */
function drawFlow(container, { phases, yes, whoOf, onPhase, onQuestion }) {
  const flow = buildFlow(phases);
  const path = followFlow(flow, yes);
  const { width, height, boxes, arrows } = layoutFlow(flow);
  const focused = document.activeElement?.closest("#flow [data-node]")?.dataset.node;

  const canvas = html("div", "flow-canvas");
  canvas.style.cssText = `width:${width}px;height:${height}px`;
  canvas.append(drawArrows(flow.edges.map(({ id, kind }) => ({ path: arrows[id].path, on: path.has(id), kind })), width, height));
  for (const edge of flow.edges) if (arrows[edge.id].label) canvas.append(edgeLabel(edge, arrows[edge.id].label, path));
  for (const node of flow.nodes) {
    const box = node.kind === "phase" ? phaseBox(phases[node.phase], node.phase, whoOf, onPhase) : node.kind === "question" ? questionBox(node, yes, onQuestion) : html("div", "flow-result", "Result");
    const { left, top, width: boxWidth, height: boxHeight } = boxes[node.id];
    box.style.cssText = `left:${left}px;top:${top}px;width:${boxWidth}px;height:${boxHeight}px`;
    box.classList.add("flow-node");
    box.classList.toggle("off", !path.has(node.id));
    box.dataset.node = node.id;
    canvas.append(box);
  }
  container.replaceChildren(canvas);
  if (focused) [...container.querySelectorAll("[data-node]")].find((box) => box.dataset.node === focused)?.focus();
}

function edgeLabel(edge, { left, top }, path) {
  const label = html("span", `flow-label${path.has(edge.id) ? "" : " off"}`, edge.kind);
  label.style.cssText = `left:${left}px;top:${top}px`;
  return label;
}

function phaseBox(phase, index, whoOf, onPhase) {
  const { text, note } = whoOf(phase);
  const box = html("button", `flow-phase ${phase.who}${phase.count > 1 ? " many" : ""}${note ? " changed" : ""}`);
  box.type = "button";
  box.dataset.phase = index;
  box.title = [text, note, phase.does].filter(Boolean).join("\n"); // the box cuts long texts
  box.append(html("strong", "", phase.id), html("span", "flow-who", note ? `${text}. ${note}` : text), html("span", "flow-does", phase.does));
  box.addEventListener("click", () => onPhase(index));
  return box;
}

function questionBox({ id, text }, yes, onQuestion) {
  const box = html("button", "flow-question");
  box.type = "button";
  box.setAttribute("aria-pressed", String(yes.has(id)));
  box.setAttribute("aria-label", `${text}? Answered ${yes.has(id) ? "yes" : "no"}`);
  box.append(html("span", "", `${text[0].toUpperCase()}${text.slice(1)}?`));
  box.addEventListener("click", () => onQuestion(id));
  return box;
}
