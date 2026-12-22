// alma wait [<execution>] [--minutes <n>]
import { setTimeout as sleep } from "node:timers/promises";
import { executionIsRunning } from "../execution/executionIsRunning.mjs";
import { readReport } from "../report/readReport.mjs";
import { renderStatus } from "../report/renderStatus.mjs";
import { CommandError } from "./commandError.mjs";
import { locateExecution } from "./locateExecution.mjs";

const POLL_MS = 1000;
const MINUTE_MS = 60_000;

export const waitCommand = {
  usage: "wait [<execution>] [--minutes <n>]",
  summary: "Waits for the execution to stop, then shows its status",
  options: { minutes: { type: "string", default: "10" } },
  positionals: [0, 1],
  run: async ({ positionals: [id], values, executionsFolder }) => {
    const minutes = Number(values.minutes || NaN);
    if (!(minutes > 0)) throw new CommandError("--minutes takes a number above zero");
    const folder = await locateExecution(executionsFolder, id);
    const deadline = performance.now() + minutes * MINUTE_MS;
    while (performance.now() < deadline && (await executionIsRunning(folder))) await sleep(POLL_MS);
    return renderStatus(await readReport(folder));
  },
};
