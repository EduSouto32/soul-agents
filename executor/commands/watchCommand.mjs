// alma watch [<execution>] [--no-open]
import { setTimeout as sleep } from "node:timers/promises";
import { readBoard } from "../board/readBoard.mjs";
import { serveBoard } from "../board/serveBoard.mjs";
import { executionIsRunning } from "../execution/executionIsRunning.mjs";
import { openPage } from "../page/openPage.mjs";
import { readReport } from "../report/readReport.mjs";
import { renderStatus } from "../report/renderStatus.mjs";
import { CommandError } from "./commandError.mjs";
import { locateExecution } from "./locateExecution.mjs";

const POLL_MS = 1000;
/** Time for an open page to ask for the final state before the server goes away. */
const FAREWELL_MS = 5000;

export const watchCommand = {
  usage: "watch [<execution>] [--no-open]",
  summary: "Shows the running execution live in the browser, on this machine only, until it ends",
  options: { "no-open": { type: "boolean", default: false } },
  positionals: [0, 1],
  run: async ({ positionals: [id], values, executionsFolder, print }) => {
    const folder = await locateExecution(executionsFolder, id);
    if (!(await executionIsRunning(folder))) throw new CommandError("the execution is not running: `report --html` shows what it did, and `dry-run <plan> --html` what a plan would do");
    await readBoard(folder); // an execution that cannot be read fails here, not in the browser
    const server = await serveBoard(() => readBoard(folder));
    try {
      print(`Live at ${server.url}`);
      if (!values["no-open"]) await openPage(server.url);
      while (await executionIsRunning(folder)) await sleep(POLL_MS);
      await Promise.race([server.ended, sleep(FAREWELL_MS, undefined, { ref: false })]);
    } finally {
      await server.close();
    }
    return renderStatus(await readReport(folder));
  },
};
