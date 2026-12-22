// Draws a board, and changes in place what changed, so that focus and scroll stay where they are. Runs in the browser.
const KINDS = { working: "active", checking: "active", "checking and reviewing": "active", "review done": "active", running: "active", done: "done", "awaiting-review": "waiting", blocked: "failed", failed: "failed" };
const drawn = { shape: null, boxes: new Map() };

/** @param {HTMLElement} container @param {object} board @param {(id: string) => void} onPart */
function drawBoard(container, board, onPart) {
  const shape = JSON.stringify(board.waves.map((wave) => wave.map(({ id, dependsOn }) => [id, dependsOn])));
  const layout = layoutPlan(board.waves);
  if (shape !== drawn.shape) build(container, board, layout, onPart);
  drawn.shape = shape;
  const states = new Map(board.waves.flat().map((part) => [part.id, part.state]));
  const arrows = layout.arrows.map(({ from, path }) => ({ path, on: states.get(from) === null || states.get(from) === "done" }));
  container.querySelector("svg").replaceWith(drawArrows(arrows, layout.width, layout.height));
  for (const part of board.waves.flat()) fillPart(drawn.boxes.get(part.id), part);
  fillFinal(drawn.boxes.get(FINAL), board.final);
}

function build(container, { waves }, { width, height, boxes, rows }, onPart) {
  const canvas = html("div", "flow-canvas");
  canvas.style.cssText = `width:${width}px;height:${height}px`;
  canvas.append(drawArrows([], width, height));
  drawn.boxes.clear();
  const place = (box, id) => {
    const { left, top, width: boxWidth, height: boxHeight } = boxes[id];
    box.style.cssText = `left:${left}px;top:${top}px;width:${boxWidth}px;height:${boxHeight}px`;
    drawn.boxes.set(id, box);
    canvas.append(box);
  };
  waves.forEach((wave, row) => {
    const label = html("span", "wave", `Wave ${row + 1}`);
    label.style.top = `${rows[row]}px`;
    canvas.append(label);
    for (const { id } of wave) {
      const box = html("button", "");
      box.type = "button";
      box.addEventListener("click", () => onPart(id));
      place(box, id);
    }
  });
  place(html("div", ""), FINAL);
  container.replaceChildren(canvas);
}

function fillPart(box, { id, role, task, dependsOn, state, who, note, spend }) {
  box.className = `flow-node part${kindClass(state)}${note ? " changed" : ""}`;
  box.replaceChildren(head(id, state), html("span", "who", `${role}, ${who}${note ? `. ${note}` : ""}`), html("span", "after", dependsOn.length > 0 ? `After ${dependsOn.join(", ")}` : ""), html("span", "task", task), html("span", "spend", spend ?? ""));
}

function fillFinal(box, { check, state }) {
  box.className = `flow-node final${kindClass(state)}`;
  box.replaceChildren(head("Final check", state), html("span", "check", check));
}

function head(name, state) {
  const line = html("span", "head");
  line.append(html("strong", "", name), html("span", "state", state ?? ""));
  return line;
}

const kindClass = (state) => (KINDS[state] ? ` is-${KINDS[state]}` : "");
