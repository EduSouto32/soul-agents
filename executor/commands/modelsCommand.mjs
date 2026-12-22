// alma models
import { readFile } from "node:fs/promises";
import { readExecutorModels } from "../plan/executorModels.mjs";
import { ROLES } from "../plan/roles.mjs";
import { renderModels } from "../report/renderModels.mjs";

const PRICES = new URL("../spend/prices.json", import.meta.url);

export const modelsCommand = {
  usage: "models",
  summary: "Which model runs each role, and the prices used in the estimates",
  positionals: [0, 0],
  anywhere: true,
  run: async ({ now }) => renderModels({ roles: ROLES, modelOf: await readExecutorModels(), prices: JSON.parse(await readFile(PRICES, "utf8")), now: now() }),
};
