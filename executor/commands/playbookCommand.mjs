// alma playbook [<id>] [--install <file>]
import path from "node:path";
import { findPlaybook, installPlaybooks, readPlaybooks } from "../playbooks/playbookFiles.mjs";
import { renderPlaybook, renderPlaybookList } from "../playbooks/renderPlaybook.mjs";
import { CommandError } from "./commandError.mjs";

export const playbookCommand = {
  usage: "playbook [<id>] [--install <file>]",
  summary: "Lists the playbooks, shows one, or installs yours",
  options: { install: { type: "string" } },
  positionals: [0, 1],
  anywhere: true,
  run: async ({ positionals: [id], values, folder, ownerFolder }) => {
    if (values.install !== undefined) {
      if (id !== undefined) throw new CommandError("use --install alone");
      const ids = await installPlaybooks(ownerFolder, path.resolve(folder, values.install));
      return `Installed: ${ids.join(", ") || "none; only the ones of soul-agents are left"}. The ones that were there are in playbooks.previous.json, in ${ownerFolder}.`;
    }
    const playbooks = await readPlaybooks(ownerFolder);
    return id === undefined ? renderPlaybookList(playbooks) : renderPlaybook(id, findPlaybook(playbooks, id));
  },
};
