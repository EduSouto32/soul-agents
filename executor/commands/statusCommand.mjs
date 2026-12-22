// alma status [<execution>]
import { readReport } from "../report/readReport.mjs";
import { renderStatus } from "../report/renderStatus.mjs";
import { locateExecution } from "./locateExecution.mjs";

export const statusCommand = {
  usage: "status [<execution>]",
  summary: "Where the execution stands and what to do next",
  positionals: [0, 1],
  run: async ({ positionals: [id], executionsFolder }) => renderStatus(await readReport(await locateExecution(executionsFolder, id))),
};
