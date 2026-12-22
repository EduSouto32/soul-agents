// Reads codex's stdout (exec --json, one event per line): the last agent message, in the schema format. Pure function.
import { AdapterOutputError, AdapterResponseError, AdapterTimeoutError } from "../shared/adapterErrors.mjs";
import { invalidResponseReason } from "../shared/responseSchema.mjs";

/**
 * @param {{ code: number | null, stdout: string, timedOut: boolean }} output @param {{ logFile: string, timeoutMs: number }} context
 * @returns {{ status: string, summary: string, pending: string }}
 */
export function parseOutput(output, { logFile, timeoutMs }) {
  if (output.timedOut) throw new AdapterTimeoutError("codex", timeoutMs, logFile);
  const refuse = (reason) => {
    throw new AdapterResponseError("codex", reason, logFile);
  };
  const events = output.stdout.split(/\r?\n/).filter((line) => line.trim() !== "").flatMap((line) => {
    try {
      return [JSON.parse(line)];
    } catch (error) {
      return output.code === 0 ? refuse(`the output has a line that is not JSON (${error.message})`) : [];
    }
  });
  // It says why it failed (quota, login, model): that is worth more than the exit code.
  const failure = events.findLast((event) => event?.type === "turn.failed")?.error?.message;
  if (failure) refuse(failure);
  if (output.code !== 0) throw new AdapterOutputError("codex", output.code, logFile);

  const text = events.findLast((event) => event?.type === "item.completed" && event.item?.type === "agent_message")?.item.text;
  if (typeof text !== "string") refuse("the output had no response text");
  let response;
  try {
    response = JSON.parse(text);
  } catch (error) {
    refuse(`the response text is not JSON (${error.message})`);
  }
  const reason = invalidResponseReason(response);
  if (reason) refuse(reason);
  return { status: response.status, summary: response.summary, pending: response.pending };
}
