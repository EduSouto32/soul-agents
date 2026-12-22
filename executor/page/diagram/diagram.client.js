// The pieces the diagrams of the pages share. Runs in the browser.
const SVG = "http://www.w3.org/2000/svg";

function html(tag, className, text = "") {
  const node = document.createElement(tag);
  node.className = className;
  node.textContent = text;
  return node;
}

/** @param {{ path: string, on: boolean, kind?: string }[]} arrows the ones that are on go last, over the others */
function drawArrows(arrows, width, height) {
  const svg = svgNode("svg", { width, height, "aria-hidden": "true" });
  for (const { path, on, kind = "" } of arrows.toSorted((a, b) => a.on - b.on)) {
    svg.append(svgNode("path", { d: path, class: `flow-arrow ${kind}${on ? "" : " off"}`, "marker-end": on ? "url(#head)" : "url(#head-off)" }));
  }
  const heads = svgNode("defs", {});
  for (const id of ["head", "head-off"]) {
    const marker = svgNode("marker", { id, viewBox: "0 0 8 8", refX: 7, refY: 4, markerWidth: 8, markerHeight: 8, markerUnits: "userSpaceOnUse", orient: "auto" });
    marker.append(svgNode("path", { d: "M0 0 L8 4 L0 8 Z" }));
    heads.append(marker);
  }
  svg.append(heads);
  return svg;
}

function svgNode(tag, attributes) {
  const node = document.createElementNS(SVG, tag);
  for (const [name, value] of Object.entries(attributes)) node.setAttribute(name, value);
  return node;
}
