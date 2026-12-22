// Shows the playbooks and collects the owner's changes. Runs in the browser; nothing leaves the page but the file the owner downloads.
const $ = (selector) => document.querySelector(selector);
const { bundled, own, roles, routes, quota } = JSON.parse($("#data").textContent);
const playbooks = structuredClone({ ...bundled, ...own });
const MAX_PARTS = 8;
let current = Object.keys(playbooks)[0];
let open = null; // the index of the phase in the dialog
let dirty = false;
let decision = quota?.decision ?? "normal";
const answeredYes = new Set(); // the questions of the playbook on the screen

const isChanged = (id) => JSON.stringify(playbooks[id]) !== JSON.stringify(bundled[id]);
const changes = () => Object.fromEntries(Object.entries(playbooks).filter(([id]) => isChanged(id)));

function element(tag, properties = {}, ...children) {
  const node = Object.assign(document.createElement(tag), properties);
  node.append(...children);
  return node;
}
const cleared = (selector, ...children) => $(selector).replaceChildren(...children);
function changed() {
  dirty = true;
  render();
}

function render() {
  const playbook = playbooks[current];
  cleared("#playbooks", ...Object.entries(playbooks).map(([id, { name }]) => {
    const button = element("button", { type: "button", textContent: isChanged(id) ? `${name} (changed)` : name, onclick: () => select(id) });
    button.setAttribute("aria-current", String(id === current));
    return element("li", {}, button);
  }));
  $("#origin").textContent = !bundled[current] ? "Yours" : isChanged(current) ? "Changed by you" : "From soul-agents";
  $("#restore").textContent = bundled[current] ? "Restore original" : "Delete playbook";
  $("#restore").disabled = Boolean(bundled[current]) && !isChanged(current);
  $("#download").disabled = !dirty;
  cleared("#name", editable("name", "Name"));
  cleared("#goal", editable("goal", "Goal"));
  cleared("#when", ...[["pickWhen", "Pick when"], ["avoidWhen", "Avoid when"], ["saves", "Saves"]].flatMap(([field, label]) => [element("dt", { textContent: label }), element("dd", {}, editable(field, label))]));
  drawCurrentFlow();
  cleared("#phases", ...playbook.phases.map(phaseItem));
  $("#next").textContent = playbook.next ? `Then: ${playbooks[playbook.next]?.name ?? playbook.next}` : "";
}

function drawCurrentFlow() {
  const { phases } = playbooks[current];
  drawFlow($("#flow"), {
    phases, yes: answeredYes, whoOf,
    onPhase: edit,
    onQuestion: (id) => {
      if (!answeredYes.delete(id)) answeredYes.add(id);
      drawCurrentFlow();
    },
  });
}

/** Who does a phase, with the quota chosen on the screen. */
function whoOf(phase) {
  if (phase.who === "lead") return { text: "you", note: null };
  if (phase.who === "executor") return { text: "automatic", note: null };
  const { who, note } = routes[decision][phase.role];
  return { text: who.length > 0 ? `${phase.count} × ${phase.role}, ${who.join(" + ")}` : `${phase.count} × ${phase.role}, waiting`, note };
}

/** A text edited in its own place. An optional text left empty goes away; a required one goes back to what it was. */
function editable(field, label) {
  const playbook = playbooks[current];
  const node = element("span", { className: "edit", contentEditable: "plaintext-only", textContent: playbook[field] ?? "", tabIndex: 0 });
  node.setAttribute("role", "textbox");
  node.setAttribute("aria-label", label);
  node.addEventListener("keydown", (event) => { if (event.key === "Enter") { event.preventDefault(); node.blur(); } });
  node.addEventListener("blur", () => {
    const value = node.textContent.trim();
    if (value === (playbook[field] ?? "")) return;
    if (value) playbook[field] = value;
    else if (["avoidWhen", "saves"].includes(field)) delete playbook[field];
    else { node.textContent = playbook[field]; return; }
    dirty = true;
    setTimeout(render); // after the click that took the focus away
  });
  return node;
}

/** The list has no arrows: it says in words when the phase runs and where it goes. */
function branchNotes(phase, index) {
  return [
    phase.if && `Only if ${phase.if}`,
    phase.continues && `Only if ${playbooks[current].phases[index - 1].id} ran`,
    phase.then && (phase.then === "done" ? "Then it finishes" : `Then back to ${phase.then}`),
  ].filter(Boolean);
}

function phaseItem(phase, index) {
  const button = element("button", { type: "button", className: "phase", onclick: () => edit(index) },
    element("strong", { textContent: phase.id }), element("span", { className: "small soft", textContent: whoOf(phase).text }),
    element("span", { textContent: phase.does }), ...branchNotes(phase, index).map((note) => element("span", { className: "small soft", textContent: note })));
  button.dataset.phase = index;
  return element("li", {}, button);
}

function select(id) {
  current = id;
  answeredYes.clear();
  render();
}

function edit(index) {
  open = index;
  const phase = playbooks[current].phases[index];
  $("#editor-title").textContent = phase.id;
  $("#up").disabled = index === 0;
  $("#down").disabled = index === playbooks[current].phases.length - 1;
  $("#remove").disabled = playbooks[current].phases.length === 1;
  const text = (name, label, properties = {}) => field(label, element(properties.long ? "textarea" : "input", { name, value: phase[name] ?? "", required: Boolean(properties.required), ...(properties.pattern && { pattern: properties.pattern, title: "Lowercase letters, numbers and hyphens" }) }));
  const who = choice("who", phase.who, { lead: "You", parts: "Agents, as parts of the plan", executor: "The executor, by itself" });
  const role = field("Role", choice("role", phase.role, Object.fromEntries(Object.entries(roles).map(([name, executor]) => [name, `${name} (${executor})`]))));
  const count = field("Parts", element("input", { name: "count", type: "number", min: 1, max: MAX_PARTS, required: true, value: phase.count ?? 1 }));
  const update = () => { role.hidden = count.hidden = who.value !== "parts"; count.querySelector("input").disabled = who.value !== "parts"; };
  who.addEventListener("change", update);
  update();
  cleared("#fields", text("id", "Id", { required: true, pattern: "[a-z0-9]+(-[a-z0-9]+)*" }), field("Who", who), role, count,
    text("does", "What it does", { long: true, required: true }), text("if", "Only if"), ...thenField(phase, index), text("returns", "Returns"), text("gate", "Moves on when"), text("limit", "Limit"));
  if (!$("#editor").open) $("#editor").showModal();
}

/** Where a branch ends. Only for a phase that is in one, and not when the next phase continues it. */
function thenField(phase, index) {
  const { phases } = playbooks[current];
  if ((!phase.if && !phase.continues) || phases[index + 1]?.continues) return [];
  const targets = returnTargets(phases, index).map((id) => [id, `Goes back to ${id}`]);
  return [field("Afterwards", choice("then", phase.then ?? "", { "": "Goes on to the next phase", ...Object.fromEntries(targets), done: "Finishes" }))];
}

const field = (label, input) => element("label", {}, label, input);
function choice(name, value, options) {
  const select = element("select", { name }, ...Object.entries(options).map(([id, label]) => element("option", { value: id, textContent: label })));
  if (value) select.value = value;
  return select;
}

/** Takes the dialog's fields into the phase. Returns false, and shows why, while one is not valid. */
function save() {
  const form = $("#editor form");
  const id = form.elements.namedItem("id");
  const phases = playbooks[current].phases;
  id.setCustomValidity(phases.some((phase, index) => index !== open && phase.id === id.value) ? "Another phase has this id" : "");
  if (!form.reportValidity()) return false;
  const values = Object.fromEntries(new FormData(form));
  const { id: previousId, chain, later, continues, then } = phases[open];
  const agents = values.who === "parts";
  const next = {
    id: values.id, who: values.who, ...(agents && { role: values.role, count: Number(values.count) }), does: values.does.trim(),
    ...(continues && { continues }), ...((values.then ?? then) && { then: values.then ?? then }),
    ...(agents && chain && { chain }), ...(agents && later && { later }),
    ...Object.fromEntries(["if", "returns", "gate", "limit"].filter((name) => values[name].trim()).map((name) => [name, values[name].trim()])),
  };
  const sorted = (object) => JSON.stringify(Object.entries(object).sort());
  if (sorted(next) !== sorted(phases[open])) {
    phases[open] = next;
    for (const phase of phases) if (phase.then === previousId) phase.then = next.id;
    playbooks[current].phases = repairPhases(phases);
    changed();
  }
  return true;
}

function move(step) {
  if (!save()) return;
  const { phases } = playbooks[current];
  const target = open + step;
  [phases[open], phases[target]] = [phases[target], phases[open]];
  playbooks[current].phases = repairPhases(phases);
  changed();
  edit(target);
}

function freeId(wanted, taken) {
  let id = wanted;
  for (let number = 2; taken.includes(id); number++) id = `${wanted}-${number}`;
  return id;
}

$("#editor form").addEventListener("submit", (event) => { if (!save()) event.preventDefault(); });
$("#fields").addEventListener("input", (event) => event.target.setCustomValidity(""));
$("#editor").addEventListener("close", () => [...document.querySelectorAll(`[data-phase="${open}"]`)].find((button) => button.offsetParent)?.focus());
$("#up").addEventListener("click", () => move(-1));
$("#down").addEventListener("click", () => move(1));
$("#remove").addEventListener("click", () => {
  playbooks[current].phases = repairPhases(playbooks[current].phases.toSpliced(open, 1));
  changed();
  $("#editor").close();
});
$("#add").addEventListener("click", () => {
  const { phases } = playbooks[current];
  phases.push({ id: freeId("phase", phases.map((phase) => phase.id)), who: "lead", does: "Describe what happens here." });
  changed();
  edit(phases.length - 1);
});
$("#copy").addEventListener("click", () => {
  const id = freeId(`${current}-copy`, Object.keys(playbooks));
  playbooks[id] = { ...structuredClone(playbooks[current]), name: `${playbooks[current].name} (copy)` };
  dirty = true;
  select(id);
});
$("#restore").addEventListener("click", () => {
  if (bundled[current]) playbooks[current] = structuredClone(bundled[current]);
  else {
    delete playbooks[current];
    current = Object.keys(playbooks)[0];
  }
  changed();
});
$("#download").addEventListener("click", () => {
  const url = URL.createObjectURL(new Blob([`${JSON.stringify({ playbooks: changes() }, null, 2)}\n`], { type: "application/json" }));
  element("a", { href: url, download: "playbooks.json" }).click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
  dirty = false;
  render();
});
const QUOTAS = { normal: "with room", "gemini-at-limit": "Gemini at the limit", "gemini-at-limit+codex-at-limit": "Gemini and Codex at the limit", "claude-at-limit": "Claude at the limit", "both-at-limit": "both at the limit" };
$("#quota").append(...Object.entries(QUOTAS).map(([id, label]) => element("option", { value: id, textContent: id === quota?.decision ? `now: ${label}` : label })));
$("#quota").value = decision;
$("#quota").addEventListener("change", (event) => {
  decision = event.target.value;
  render();
});
$("#readings").textContent = quota ? quota.readings.join(" · ") : "The quota could not be read.";
addEventListener("beforeunload", (event) => { if (dirty) event.preventDefault(); });
render();
