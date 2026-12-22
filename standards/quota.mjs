// Shows how much of the quota Claude, Gemini and Codex have already used, and says whether the work should switch AI.
// Usage: node standards/quota.mjs
import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { homedir } from "node:os";
import { basename, dirname, join, resolve } from "node:path";
import { readAgyQuota } from "./agyQuota.mjs";
import { askCodexQuota } from "./askCodexQuota.mjs";
import { readOrcaQuota } from "./orcaQuota.mjs";
import { decideByQuota } from "./decideByQuota.mjs";
import { appsDataFolder } from "./targets.mjs";

const AGY_TIMEOUT_MS = 15_000;

const DECISION_MESSAGES = {
  normal: " keep the usual split.",
  "gemini-at-limit": " spare Gemini; hand the work to Claude.",
  "claude-at-limit": " spare Claude; hand over what you can to Gemini or switch account.",
  "both-at-limit": " Claude and Gemini at the limit; pause or switch account.",
};

function currentAccountOf(configDir) {
  if (!configDir) return "default";
  const parent = dirname(resolve(configDir));
  if (basename(dirname(parent)) === "claude-profiles") return basename(parent);
  return "default";
}

function readFileOrNothing(path) {
  try {
    return readFileSync(path, "utf8");
  } catch {
    return null;
  }
}

function readGeminiFromAgy() {
  try {
    const output = execFileSync("agy", ["usage", "--json"], {
      encoding: "utf8",
      timeout: AGY_TIMEOUT_MS,
      stdio: ["ignore", "pipe", "ignore"],
      windowsHide: true,
    });
    return readAgyQuota(output);
  } catch {
    return null;
  }
}

const percent = (value) => (value === null ? "?" : `${Math.round(value)}%`);

function lineOfAi(label, quota) {
  if (!quota) return `${label}: unavailable`;
  return `${label}: 5h ${percent(quota.session)}, week ${percent(quota.week)}`;
}

const account = currentAccountOf(process.env.CLAUDE_CONFIG_DIR);
const appsData = appsDataFolder(process.platform, process.env, homedir());
const orcaFile = join(appsData, "orca", "orca-usage-readings.json");
const now = Math.floor(Date.now() / 1000);

const orca = readOrcaQuota({ content: readFileOrNothing(orcaFile), account, now });
const geminiFromAgy = readGeminiFromAgy();
const gemini = geminiFromAgy ?? orca.gemini;
const geminiSource = geminiFromAgy || !orca.gemini ? "Gemini" : "Gemini (Orca)";

const codex = await askCodexQuota();
const decision = decideByQuota({ claude: orca.claude, gemini, codex });
const [claudeAndGemini] = decision.split("+");

console.log(lineOfAi(`Claude (${account})`, orca.claude));
console.log(lineOfAi(geminiSource, gemini));
if (codex) console.log(`Codex: ${codex.windows.map(({ name, used }) => `${name} ${percent(used)}`).join(", ")}${codex.reached ? " (limit reached)" : ""}`);
// The "Decision:" label is read by executor/execution/quotaExitDecision.mjs: it is a protocol token, keep it as is.
console.log(`Decision: ${decision} —${DECISION_MESSAGES[claudeAndGemini]}`);

if (claudeAndGemini === "claude-at-limit") {
  const others = orca.claudeAccounts.filter((item) => item.account !== account);
  if (others.length > 0) {
    const list = others.map((item) => `${item.account} (${Math.round(item.worst)}%)`).join(", ");
    console.log(`Other Claude accounts: ${list}`);
  } else {
    console.log("Other Claude accounts: none found.");
  }
}
