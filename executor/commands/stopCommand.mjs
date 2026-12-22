// alma stop [<execution>]: asks the process that runs it to stop. It kills the agents, keeps what is ready and closes the record.
import path from "node:path";
import { requestStop } from "../control/stopRequest.mjs";
import { executionIsRunning } from "../execution/executionIsRunning.mjs";
import { CommandError } from "./commandError.mjs";
import { locateExecution } from "./locateExecution.mjs";

export const stopCommand = {
  usage: "stop [<execution>]",
  summary: "Stops the execution, keeping what is ready",
  positionals: [0, 1],
  run: async ({ positionals: [id], executionsFolder, now }) => {
    const folder = await locateExecution(executionsFolder, id);
    const name = path.basename(folder);
    if (!(await executionIsRunning(folder))) throw new CommandError(`execution ${name} is not running`);
    await requestStop(folder, now());
    return `Stop requested for ${name}. It closes in a few seconds; check with status, and continue later with resume.`;
  },
};
