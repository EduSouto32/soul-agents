// alma switch <playbook> [--why <text>] [--in <execution>]
import { findPlaybook, readPlaybooks } from "../playbooks/playbookFiles.mjs";
import { renderPlaybook } from "../playbooks/renderPlaybook.mjs";
import { switchPlaybook } from "./switchPlaybook.mjs";

export const switchCommand = {
  usage: "switch <playbook> [--why <text>] [--in <execution>]",
  summary: "Follows another playbook from here on",
  options: { why: { type: "string" }, in: { type: "string" } },
  positionals: [1, 1],
  run: async (context) => {
    const [id] = context.positionals;
    const playbook = findPlaybook(await readPlaybooks(context.ownerFolder), id);
    return `${await switchPlaybook(context, id)}\n\n${renderPlaybook(id, playbook)}`;
  },
};
