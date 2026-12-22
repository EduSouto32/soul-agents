// alma freeform [--why <text>] [--in <execution>]
import { switchPlaybook } from "./switchPlaybook.mjs";

export const freeformCommand = {
  usage: "freeform [--why <text>] [--in <execution>]",
  summary: "Goes on without a playbook",
  options: { why: { type: "string" }, in: { type: "string" } },
  positionals: [0, 0],
  run: (context) => switchPlaybook(context, null),
};
