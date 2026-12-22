// The first plan of a playbook, with the texts and the files to fill in. Pure function. It is refused by the validator until it is filled in,
// so an unfinished plan never spends quota.
import { CURRENT_FORMAT } from "../plan/validatePlan.mjs";
import { ROLES } from "../plan/roles.mjs";
import { PlaybookError } from "./playbookError.mjs";

/** @param {string} id @param {import("./validatePlaybooks.mjs").Playbook} playbook @param {number | null} [count] parts per phase, in place of the suggested */
export function scaffoldPlan(id, playbook, count = null) {
  const phases = playbook.phases.filter((phase) => phase.who === "parts" && !phase.later);
  if (phases.length === 0) throw new PlaybookError(`the playbook ${id} has no parts for the executor: you do it yourself`);
  const parts = [];
  let previous = [];
  for (const phase of phases) {
    const total = count ?? phase.count;
    const ids = Array.from({ length: total }, (_, index) => (total === 1 ? phase.id : `${phase.id}-${index + 1}`));
    ids.forEach((partId, index) => {
      const dependsOn = phase.chain && index > 0 ? [ids[index - 1]] : previous;
      parts.push(emptyPart(partId, phase.role, dependsOn));
    });
    previous = phase.chain ? ids.slice(-1) : ids;
  }
  return { format: CURRENT_FORMAT, objective: "", check: "", playbook: id, parts };
}

function emptyPart(id, role, dependsOn) {
  const { writes, reviewRequired } = ROLES[role];
  return { id, role, task: "", done: "", ...(writes && { files: [] }), ...(dependsOn.length > 0 && { dependsOn }), ...(reviewRequired && { review: true }) };
}
