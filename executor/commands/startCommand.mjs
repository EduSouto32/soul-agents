// alma start
import { checkTools } from "../doctor/checkTools.mjs";
import { lastExecution } from "../start/lastExecution.mjs";
import { renderStart } from "../start/renderStart.mjs";

export const startCommand = {
  usage: "start",
  summary: "Where to begin: what is ready and what you can do (also what alma shows without a command)",
  positionals: [0, 0],
  anywhere: true,
  run: async ({ folder }) => {
    const [checks, last] = await Promise.all([checkTools(), lastExecution(folder)]);
    return renderStart({ checks, last });
  },
};
