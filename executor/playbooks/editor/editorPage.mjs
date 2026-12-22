// The page that shows and edits the playbooks. Pure function.
import { readFileSync } from "node:fs";
import { inlineModules } from "../../page/inlineModules.mjs";
import { jsonForScript } from "../../page/escapeHtml.mjs";
import { pageShell } from "../../page/pageShell.mjs";
import { ROLES } from "../../plan/roles.mjs";

const read = (name) => readFileSync(new URL(name, import.meta.url), "utf8");
const CSS = ["../../page/diagram/diagram.css", "./editor.css", "./flow.css"].map(read).join("");
const BODY = read("./editor.html");
const SCRIPT = inlineModules([
  "../../page/diagram/roundedLine.mjs", "../flow/buildFlow.mjs", "../flow/followFlow.mjs", "../flow/layoutFlow.mjs", "../flow/repairPhases.mjs",
  "../../page/diagram/diagram.client.js", "./drawFlow.client.js", "./editor.client.js",
].map((name) => new URL(name, import.meta.url)));

/**
 * @param {Awaited<ReturnType<typeof import("../playbookFiles.mjs").readPlaybookSets>> & {
 *   routes: ReturnType<typeof import("../flow/roleRoutes.mjs").roleRoutes>, quota: ReturnType<typeof import("./quotaForPage.mjs").quotaForPage> | null
 * }} data quota null: it could not be read
 */
export function editorPage({ bundled, own, routes, quota }) {
  const roles = Object.fromEntries(Object.entries(ROLES).map(([role, { executor }]) => [role, executor]));
  const data = `<script type="application/json" id="data">${jsonForScript({ bundled, own, roles, routes, quota })}</script>`;
  return pageShell({ title: "Playbooks", css: CSS, body: `${BODY}${data}`, script: SCRIPT });
}
