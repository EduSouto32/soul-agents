// alma editor [--no-open]
import path from "node:path";
import { writePage } from "../page/writePage.mjs";
import { findOpencode } from "../adapters/opencode/findOpencode.mjs";
import { ExecutionError } from "../execution/executionError.mjs";
import { readQuotaText } from "../execution/readQuotaText.mjs";
import { availableExecutors } from "../plan/availableExecutors.mjs";
import { readExecutorModels } from "../plan/executorModels.mjs";
import { editorPage } from "../playbooks/editor/editorPage.mjs";
import { quotaForPage } from "../playbooks/editor/quotaForPage.mjs";
import { roleRoutes } from "../playbooks/flow/roleRoutes.mjs";
import { readPlaybookSets } from "../playbooks/playbookFiles.mjs";

export const editorCommand = {
  usage: "editor [--no-open]",
  summary: "Opens the playbooks as a page, to look at and to change",
  options: { "no-open": { type: "boolean", default: false } },
  positionals: [0, 0],
  anywhere: true,
  run: async ({ values, ownerFolder }) => {
    const [sets, modelOf, quota] = await Promise.all([readPlaybookSets(ownerFolder), readExecutorModels(), readQuota()]);
    const html = editorPage({ ...sets, quota, routes: roleRoutes(modelOf, availableExecutors({ opencode: findOpencode() !== null })) });
    const saved = await writePage({ file: path.join(ownerFolder, "playbooks.html"), html, open: !values["no-open"] });
    return `${saved}\nThe page downloads your changes; then: playbook --install <the downloaded file>`;
  },
};

/** The page is worth opening without the quota, and says that it could not be read. */
async function readQuota() {
  try {
    return quotaForPage(await readQuotaText());
  } catch (error) {
    if (error instanceof ExecutionError) return null;
    throw error;
  }
}
