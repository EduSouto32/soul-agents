// The folder of the execution a command acts on: the one named, the one chosen with `use`, or the most recent.
import { currentExecution } from "../control/chosenExecution.mjs";
import { executionLocation } from "../execution/executionLocation.mjs";
import { listExecutions } from "../execution/listExecutions.mjs";
import { CommandError } from "./commandError.mjs";

/** @param {string} executionsFolder @param {string} [id] @returns {Promise<string>} */
export async function locateExecution(executionsFolder, id) {
  const executions = await listExecutions(executionsFolder);
  if (id === undefined) {
    if (executions.length === 0) throw new CommandError(`no executions in this repository (${executionsFolder})`);
    return executionLocation(executionsFolder, await currentExecution(executionsFolder, executions.map((execution) => execution.id)));
  }
  const folder = executionLocation(executionsFolder, id);
  if (!executions.some((execution) => execution.id === id)) throw new CommandError(`execution ${id} does not exist in ${executionsFolder}`);
  return folder;
}
