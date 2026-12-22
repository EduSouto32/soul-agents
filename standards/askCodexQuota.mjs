// Asks codex for its quota, through its local app server. Nothing is spent. Without codex, a login or an answer in time, it is null.
import { spawn } from "node:child_process";
import { createInterface } from "node:readline";
import { readCodexQuota } from "./codexQuota.mjs";

const TIMEOUT_MS = 10_000;
const INITIALIZE = 1;
const READ_LIMITS = 2;

function readMessage(line) {
  try {
    return JSON.parse(line);
  } catch {
    return null; // not a message of the protocol
  }
}

/** @returns {Promise<import("./codexQuota.mjs").CodexQuota | null>} */
export const askCodexQuota = ({ start = spawn, timeoutMs = TIMEOUT_MS } = {}) => new Promise((resolve) => {
  const child = start("codex", ["app-server"], { stdio: ["pipe", "pipe", "ignore"], windowsHide: true });
  const finish = (quota) => {
    clearTimeout(deadline);
    child.kill();
    resolve(quota);
  };
  const deadline = setTimeout(finish, timeoutMs, null);
  const send = (message) => child.stdin.write(`${JSON.stringify(message)}\n`);
  child.once("error", () => finish(null));
  child.once("exit", () => finish(null));
  child.stdin.on("error", () => finish(null));
  createInterface({ input: child.stdout }).on("line", (line) => {
    const message = readMessage(line);
    if (message?.id === INITIALIZE) {
      send({ method: "initialized" });
      send({ id: READ_LIMITS, method: "account/rateLimits/read" });
    } else if (message?.id === READ_LIMITS) finish(readCodexQuota(message.result));
  });
  send({ id: INITIALIZE, method: "initialize", params: { clientInfo: { name: "soul-agents", version: "1" } } });
});
