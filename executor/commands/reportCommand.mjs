// alma report [<execution>] [--json | --html [--no-open]]
import path from "node:path";
import { writePage } from "../page/writePage.mjs";
import { reportPage } from "../report/reportPage.mjs";
import { readReport } from "../report/readReport.mjs";
import { renderReport } from "../report/renderReport.mjs";
import { CommandError } from "./commandError.mjs";
import { locateExecution } from "./locateExecution.mjs";

export const reportCommand = {
  usage: "report [<execution>] [--json | --html [--no-open]]",
  summary: "What each part did and spent",
  options: { json: { type: "boolean", default: false }, html: { type: "boolean", default: false }, "no-open": { type: "boolean", default: false } },
  positionals: [0, 1],
  run: async ({ positionals: [id], values, executionsFolder }) => {
    if (values.json && values.html) throw new CommandError("choose --json or --html");
    const folder = await locateExecution(executionsFolder, id);
    const report = await readReport(folder);
    if (values.html) return writePage({ file: path.join(folder, "report.html"), html: reportPage(report), open: !values["no-open"] });
    return values.json ? JSON.stringify(report, null, 2) : renderReport(report);
  },
};
