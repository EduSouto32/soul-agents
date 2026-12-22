// The page that draws a board: a file for a preview, or live, asking the local server for the changes. Pure function.
import { readFileSync } from "node:fs";
import { jsonForScript } from "../page/escapeHtml.mjs";
import { inlineModules } from "../page/inlineModules.mjs";
import { pageShell } from "../page/pageShell.mjs";

const fileOf = (name) => new URL(name, import.meta.url);
const CSS = ["../page/diagram/diagram.css", "./board.css"].map((name) => readFileSync(fileOf(name), "utf8")).join("");
const BODY = readFileSync(fileOf("./board.html"), "utf8");
const SCRIPT = inlineModules(["../page/diagram/roundedLine.mjs", "./layoutPlan.mjs", "../page/diagram/diagram.client.js", "./drawBoard.client.js", "./board.client.js"].map(fileOf));

/** @param {import("./previewBoard.mjs").Board} board */
export const boardPage = (board) => pageShell({
  title: board.title, css: CSS, script: SCRIPT, asksItsServer: board.live,
  body: `${BODY}<script type="application/json" id="data">${jsonForScript(board)}</script>`,
});
