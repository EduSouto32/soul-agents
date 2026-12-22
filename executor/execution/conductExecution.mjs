// The common core of runPlan and resumeExecution: prepares the integration, runs the waves, runs the final check if everything
// is ready and closes the record. Once the record exists, the execution ALWAYS closes it, whatever the error.
import { readBudget } from "../control/budgetFile.mjs";
import { clearStop, watchStop } from "../control/stopRequest.mjs";
import { createMeter } from "../usage/createMeter.mjs";
import { runWaves } from "./runWaves.mjs";
import { createSerialQueue } from "./serialQueue.mjs";
import { closeExecution, INTERRUPTION_REASON, STOP_REASON } from "./closeExecution.mjs";
import { verifyIntegration } from "./verifyIntegration.mjs";

/**
 * @param {{
 *   id: string, plan: import("../plan/validatePlan.mjs").Plan, waves: string[][], baseSha: string,
 *   repoRoot: string, tempFolder: string, executionFolder: string, writer: ReturnType<typeof import("./recordWriter.mjs").createRecordWriter>,
 *   adapters: Record<string, Function>, ignoreLimit: boolean, signal?: AbortSignal,
 *   readQuota: () => Promise<string>, now: () => Date, warn: (line: string) => void,
 *   notes?: string[], integrationBranch?: string | null (the one that already exists, so closing does not erase it from the record if the preparation fails),
 *   prepareIntegration: () => Promise<string>,
 *   options?: { maxConcurrent?: number, adapterTimeoutMs?: number, checkTimeoutMs?: number, runCheck?: Function, reviewer?: Function, reviewerTimeoutMs?: number }
 * }} data prepareIntegration returns the integration branch (creates or checks it); its error becomes an infrastructure error
 */
export async function conductExecution({
  id, plan, waves, baseSha, repoRoot, tempFolder, executionFolder, writer, adapters, ignoreLimit, signal: ownSignal,
  readQuota, now, warn, notes = [], integrationBranch: knownBranch = null, prepareIntegration, options = {},
}) {
  const gitQueue = createSerialQueue();
  let integrationBranch = knownBranch;
  let stops = { stoppedByQuota: false, stoppedByBudget: false };
  let finalCheck = null;
  let infraError = null;
  const stop = watchStop(executionFolder);
  const signal = ownSignal ? AbortSignal.any([ownSignal, stop.signal]) : stop.signal;
  try {
    await clearStop(executionFolder); // a request left over from the previous run does not stop this one
    integrationBranch = await prepareIntegration();
    const context = {
      execution: id, check: plan.check, repoRoot, integrationBranch, tempFolder, executionFolder,
      writer, gitQueue, adapters, warn, notes, signal, ...options,
      meter: createMeter({ writer, now, warn, readBudget: () => readBudget(executionFolder) }),
    };
    stops = await runWaves({ plan, waves, context, writer, ignoreLimit, readQuota, warn });
    const allReady = writer.record().parts.every((part) => part.state === "done");
    if (allReady && !signal.aborted) {
      finalCheck = await verifyIntegration({
        repoRoot, execution: id, integrationBranch, tempFolder, executionFolder, check: plan.check,
        partIds: plan.parts.map((part) => part.id), gitQueue, timeoutMs: options.checkTimeoutMs, runCheck: options.runCheck, signal,
      });
      if (finalCheck.note) notes.push(`final check: ${finalCheck.note}`);
    }
  } catch (error) {
    infraError = error;
    warn(`infrastructure error: ${error.message}`);
  } finally {
    stop.close();
  }
  return closeExecution({
    id, executionFolder, integrationBranch, baseSha, writer, repoRoot, ...stops, finalCheck, infraError, notes,
    interrupted: signal.aborted, interruptionReason: stop.signal.aborted ? STOP_REASON : INTERRUPTION_REASON, now,
  });
}
