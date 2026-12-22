// The execution the commands would act on in this folder. Without a repository or an execution there is none, and that is fine for who is starting.
import { currentExecution } from "../control/chosenExecution.mjs";
import { executionLocation } from "../execution/executionLocation.mjs";
import { executionsFolder } from "../execution/executionsFolder.mjs";
import { listExecutions } from "../execution/listExecutions.mjs";
import { openRepository } from "../openRepository.mjs";
import { readReport } from "../report/readReport.mjs";
import { RepositoryError } from "../repositoryError.mjs";

/** @param {string} folder @returns {Promise<{ objective: string, status: string } | null>} */
export async function lastExecution(folder) {
  let repository;
  try {
    repository = await openRepository(folder);
  } catch (error) {
    if (error instanceof RepositoryError) return null;
    throw error;
  }
  const executions = executionsFolder(repository.repoRoot);
  const ids = (await listExecutions(executions)).map(({ id }) => id);
  if (ids.length === 0) return null;
  const { objective, status } = await readReport(executionLocation(executions, await currentExecution(executions, ids)));
  return { objective, status };
}
