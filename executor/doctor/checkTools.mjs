// Whether what the executor calls is installed and logged in. Each check says how to fix what is missing. Nothing is spent.
import { readAgyQuota } from "../../standards/agyQuota.mjs";
import { findOpencode } from "../adapters/opencode/findOpencode.mjs";
import { runTool } from "../adapters/shared/runTool.mjs";

const MIN_NODE_MAJOR = 22;

/** @typedef {{ name: string, status: "ok" | "warning" | "missing", detail: string }} Check */

/** @param {{ run?: typeof runTool, locateOpencode?: typeof findOpencode, nodeVersion?: string }} [tools] @returns {Promise<Check[]>} */
export function checkTools({ run = runTool, locateOpencode = findOpencode, nodeVersion = process.versions.node } = {}) {
  return Promise.all([checkNode(nodeVersion), checkGit(run), checkClaude(run), checkGemini(run), checkOpencode(locateOpencode), checkCodex(run)]);
}

const firstLine = (text) => text.trim().split(/\r?\n/)[0];

function checkNode(version) {
  const enough = Number(version.split(".")[0]) >= MIN_NODE_MAJOR;
  return { name: "Node", status: enough ? "ok" : "missing", detail: enough ? version : `${version}; install ${MIN_NODE_MAJOR} or newer` };
}

async function checkGit(run) {
  const { ok, stdout } = await run("git", ["--version"]);
  return { name: "Git", status: ok ? "ok" : "missing", detail: ok ? firstLine(stdout) : "install git" };
}

async function checkClaude(run) {
  const [version, login] = await Promise.all([run("claude", ["--version"]), run("claude", ["auth", "status"])]);
  if (!version.found) return { name: "Claude", status: "missing", detail: "install Claude Code; it runs rule, data-tests and the review" };
  const loggedIn = parse(login.stdout)?.loggedIn;
  if (loggedIn === true) return { name: "Claude", status: "ok", detail: `${firstLine(version.stdout)}, logged in` };
  if (loggedIn === false) return { name: "Claude", status: "missing", detail: "not logged in; run claude auth login" };
  return { name: "Claude", status: "warning", detail: `${firstLine(version.stdout)}; could not tell whether it is logged in` };
}

async function checkGemini(run) {
  const [version, usage] = await Promise.all([run("agy", ["--version"]), run("agy", ["usage", "--json"])]);
  if (!version.found) return { name: "Gemini (agy)", status: "missing", detail: "install agy; it runs explore, front and mechanical" };
  if (usage.ok && readAgyQuota(usage.stdout)) return { name: "Gemini (agy)", status: "ok", detail: `${firstLine(version.stdout)}, logged in` };
  return { name: "Gemini (agy)", status: "warning", detail: `${firstLine(version.stdout)}; it did not answer its usage, open agy to check the login` };
}

function checkOpencode(locate) {
  const found = locate();
  return { name: "OpenCode", status: found ? "ok" : "warning", detail: found ? "installed" : "not installed; explore stays only with Gemini" };
}

async function checkCodex(run) {
  const [version, login] = await Promise.all([run("codex", ["--version"]), run("codex", ["login", "status"])]);
  if (!version.found) return { name: "Codex", status: "warning", detail: "not installed; Claude takes over from Gemini at its limit" };
  if (!login.ok) return { name: "Codex", status: "warning", detail: `${firstLine(version.stdout)}, not logged in; run codex login` };
  return { name: "Codex", status: "ok", detail: `${firstLine(version.stdout)}, logged in` };
}

function parse(text) {
  try {
    return JSON.parse(text);
  } catch {
    return null; // an answer in another format: the check says it could not tell
  }
}
