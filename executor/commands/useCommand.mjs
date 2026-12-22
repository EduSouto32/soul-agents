// alma use <execution>
import path from "node:path";
import { chooseExecution } from "../control/chosenExecution.mjs";
import { listExecutions } from "../execution/listExecutions.mjs";
import { locateExecution } from "./locateExecution.mjs";

export const useCommand = {
  usage: "use <execution>",
  summary: "Makes the commands act on this execution, until another one starts",
  positionals: [1, 1],
  run: async ({ positionals: [wanted], executionsFolder }) => {
    const id = path.basename(await locateExecution(executionsFolder, wanted));
    const [latest] = await listExecutions(executionsFolder);
    await chooseExecution(executionsFolder, { id, latest: latest.id });
    return `The commands now act on ${id}.`;
  },
};
