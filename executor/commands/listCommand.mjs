// alma list
import { currentExecution } from "../control/chosenExecution.mjs";
import { listExecutions } from "../execution/listExecutions.mjs";
import { readReport } from "../report/readReport.mjs";
import { renderList } from "../report/renderList.mjs";

export const listCommand = {
  usage: "list",
  summary: "The executions of this repository",
  positionals: [0, 0],
  run: async ({ executionsFolder }) => {
    const executions = await listExecutions(executionsFolder);
    const current = await currentExecution(executionsFolder, executions.map((execution) => execution.id));
    return renderList(await Promise.all(executions.map(async ({ id, folder, error }) => ({ id, error, report: error ? null : await readReport(folder) }))), current);
  },
};
