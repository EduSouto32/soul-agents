// Shapes that look drawn by hand. The wobble comes from a fixed seed: the same drawing always gives the same file.
import { readFileSync } from "node:fs";

const FONT = readFileSync(new URL("./patrick-hand.woff2", import.meta.url)).toString("base64");
const THEMES = Object.freeze({
  light: { ink: "#1f1b2d", soft: "#6b6580", violet: "#7c4dff", blue: "#2f6fde", orange: "#d9682b", green: "#1f9d57", gray: "#7a748c" },
  dark: { ink: "#ece9f5", soft: "#a39db8", violet: "#c4a7ff", blue: "#6ea8fe", orange: "#f0a070", green: "#6fcf97", gray: "#b9b4c7" },
});
const CORNER = 14;
const LINE_HEIGHT = 1.2;

function seededRandom(seed) {
  let state = seed;
  return () => {
    state = (state * 16807) % 2147483647;
    return state / 2147483647;
  };
}

const escapeXml = (text) => text.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll('"', "&quot;");

/** @param {{ width: number, height: number, theme: keyof typeof THEMES, title: string }} drawing */
export function createSketch({ width, height, theme, title }) {
  const colors = THEMES[theme];
  const random = seededRandom(7);
  const shapes = [];
  const near = (value, reach = 1.6) => (value + (random() - 0.5) * 2 * reach).toFixed(1);
  const stroke = (path, color, extra = "") => shapes.push(`<path d="${path}" fill="none" stroke="${colors[color]}" stroke-width="1.7" stroke-linecap="round"${extra}/>`);

  const side = (x1, y1, x2, y2) => `C${near(x1 + (x2 - x1) / 3)} ${near(y1 + (y2 - y1) / 3)} ${near(x1 + ((x2 - x1) * 2) / 3)} ${near(y1 + ((y2 - y1) * 2) / 3)} ${near(x2, 0.8)} ${near(y2, 0.8)}`;
  const outline = (x, y, w, h) => {
    const [r, b, c] = [x + w, y + h, CORNER];
    return `M${near(x + c)} ${near(y)}${side(x + c, y, r - c, y)}Q${r} ${y} ${near(r, 0.8)} ${near(y + c, 0.8)}${side(r, y + c, r, b - c)}Q${r} ${b} ${near(r - c, 0.8)} ${near(b, 0.8)}${side(r - c, b, x + c, b)}Q${x} ${b} ${near(x, 0.8)} ${near(b - c, 0.8)}${side(x, b - c, x, y + c)}Q${x} ${y} ${near(x + c)} ${near(y)}`;
  };

  /** @param {string[]} lines centered on x; the first one starts at y */
  function text(x, y, lines, { size = 20, color = "ink", anchor = "middle" } = {}) {
    lines.forEach((line, index) => shapes.push(`<text x="${x}" y="${(y + index * size * LINE_HEIGHT).toFixed(1)}" font-size="${size}" fill="${colors[color]}" text-anchor="${anchor}">${escapeXml(line)}</text>`));
  }

  /** A box with a title and, below it, smaller lines. */
  function box({ x, y, w, h, color, title: heading, lines = [] }) {
    shapes.push(`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${CORNER}" fill="url(#hatch-${color})"/>`);
    stroke(outline(x, y, w, h), color);
    stroke(outline(x, y, w, h), color, ' opacity=".55"');
    const [big, small] = [23, 17];
    const top = y + (h - big * LINE_HEIGHT - lines.length * small * LINE_HEIGHT) / 2 + big * 0.95;
    text(x + w / 2, top, [heading], { size: big });
    text(x + w / 2, top + big * LINE_HEIGHT - 2, lines, { size: small, color: "soft" });
  }

  const frame = (x, y, w, h) => stroke(outline(x, y, w, h), "soft", ' stroke-dasharray="7 8"');

  /** An arrow that may bend: `bend` is how far its middle leaves the straight line. */
  function arrow([x1, y1], [x2, y2], { color = "ink", bend = 0, dashed = false } = {}) {
    const length = Math.hypot(x2 - x1, y2 - y1);
    const [cx, cy] = [(x1 + x2) / 2 - ((y2 - y1) / length) * bend * 2, (y1 + y2) / 2 + ((x2 - x1) / length) * bend * 2];
    stroke(`M${near(x1)} ${near(y1)}Q${near(cx)} ${near(cy)} ${x2} ${y2}`, color, dashed ? ' stroke-dasharray="6 7"' : "");
    const angle = Math.atan2(y2 - cy, x2 - cx);
    const tip = (turn) => `${near(x2 - 13 * Math.cos(angle + turn), 0.8)} ${near(y2 - 13 * Math.sin(angle + turn), 0.8)}`;
    stroke(`M${tip(0.45)}L${x2} ${y2}L${tip(-0.45)}`, color);
  }

  function person(x, y, color) {
    shapes.push(`<circle cx="${x}" cy="${y}" r="20" fill="url(#hatch-${color})"/>`);
    stroke(`M${x + 20} ${y}C${x + 21} ${y + 27} ${x - 21} ${y + 26} ${x - 20} ${y}S${x + 19} ${y - 27} ${x + 20} ${y + 2}`, color);
    stroke(`M${x - 7} ${y - 3}v3M${x + 7} ${y - 3}v3M${x - 7} ${y + 8}q7 6 14 0`, "ink");
    stroke(`M${x} ${y + 21}q2 22 0 42M${x - 24} ${y + 46}q12 -14 24 -14q12 2 24 -10M${x} ${y + 63}q-6 18 -16 32M${x} ${y + 63}q8 16 17 31`, color);
  }

  const hatch = (name) => `<pattern id="hatch-${name}" width="9" height="9" patternUnits="userSpaceOnUse" patternTransform="rotate(-42)"><rect width="9" height="9" fill="${colors[name]}" opacity=".07"/><path d="M0 4.5H9" stroke="${colors[name]}" stroke-width="1.3" opacity=".26"/></pattern>`;
  const render = () => [
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${width} ${height}" width="${width}" height="${height}" role="img" aria-label="${escapeXml(title)}">`,
    `<defs><style>@font-face{font-family:"Patrick Hand";src:url(data:font/woff2;base64,${FONT}) format("woff2")}text{font-family:"Patrick Hand",cursive}</style>${["violet", "blue", "orange", "green", "gray"].map(hatch).join("")}</defs>`,
    ...shapes, "</svg>", "",
  ].join("\n");

  return { box, frame, arrow, text, person, render };
}
