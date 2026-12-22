// alma spend [--session <id>] [--json]
import { readFile } from "node:fs/promises";
import { buildSpend } from "../spend/buildSpend.mjs";
import { findTranscript } from "../spend/findTranscript.mjs";
import { readSession } from "../spend/readSession.mjs";
import { renderSpend } from "../spend/renderSpend.mjs";

const PRICES = new URL("../spend/prices.json", import.meta.url);

export const spendCommand = {
  usage: "spend [--session <id>] [--json]",
  summary: "What this Claude session spent, with its subagents apart",
  options: { session: { type: "string" }, json: { type: "boolean", default: false } },
  positionals: [0, 0],
  run: async ({ values, folder }) => {
    const prices = JSON.parse(await readFile(PRICES, "utf8"));
    const spend = buildSpend(await readSession(await findTranscript({ folder, session: values.session })), prices);
    return values.json ? JSON.stringify(spend, null, 2) : renderSpend(spend, prices);
  },
};
