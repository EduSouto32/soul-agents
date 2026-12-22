// alma doctor
import { checkOwnerFiles } from "../doctor/checkOwnerFiles.mjs";
import { checkTools } from "../doctor/checkTools.mjs";
import { renderChecks } from "../doctor/renderChecks.mjs";

export const doctorCommand = {
  usage: "doctor",
  summary: "Checks that the CLIs are installed and logged in (also: setup, probe)",
  positionals: [0, 0],
  anywhere: true,
  run: async ({ ownerFolder }) => renderChecks((await Promise.all([checkTools(), checkOwnerFiles(ownerFolder)])).flat()),
};
