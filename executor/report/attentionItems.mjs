// What the owner should look at in an execution, one text per item. Pure function, shared by the text report and the page.

/** @param {ReturnType<typeof import("./buildReport.mjs").buildReport>} report @returns {string[]} */
export const attentionItems = (report) => [
  ...report.parts.filter((part) => part.summary && part.state !== "done").map((part) => `${part.id} (${part.state}): ${part.summary}${part.log ? `; log: ${part.log}` : ""}`),
  ...report.parts.filter((part) => part.switchReason).map((part) => `${part.id} ran on ${part.executor}: ${part.switchReason}`),
  ...report.parts.filter((part) => part.markReason).map((part) => `${part.id} was marked ${part.mark}: ${part.markReason}`),
  ...report.skipped.map((id) => `${id} was skipped after running; its spend is in the total`),
  ...report.notes,
];
