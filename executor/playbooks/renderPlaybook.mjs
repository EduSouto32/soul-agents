// A playbook, or the list to choose from, as text. Pure functions.
import { ROLES } from "../plan/roles.mjs";

const WHO_TEXT = Object.freeze({ lead: () => "you", executor: () => "the executor, by itself", parts: ({ role, count }) => `${count} x ${role} (${ROLES[role].executor})` });
const DETAILS = Object.freeze({ if: "only if", returns: "returns", gate: "moves on when", limit: "limit" });

/** @param {string} id @param {import("./validatePlaybooks.mjs").Playbook} playbook */
export function renderPlaybook(id, playbook) {
  return [
    `${playbook.name} (${id})`, playbook.goal, "",
    `Pick when: ${playbook.pickWhen}`,
    ...(playbook.avoidWhen ? [`Avoid when: ${playbook.avoidWhen}`] : []),
    ...(playbook.saves ? [`Saves: ${playbook.saves}`] : []), "",
    ...playbook.phases.flatMap((phase, index) => [
      `${index + 1}. ${phase.id}: ${WHO_TEXT[phase.who](phase)}`, `   ${phase.does}`,
      ...(phase.continues ? [`   only if: ${playbook.phases[index - 1].id} ran`] : []),
      ...Object.entries(DETAILS).filter(([field]) => phase[field]).map(([field, label]) => `   ${label}: ${phase[field]}`),
      ...(phase.then ? [`   then: ${phase.then === "done" ? "finish" : `back to ${phase.then}`}`] : []),
    ]),
    ...(playbook.next ? ["", `Then: ${playbook.next}`] : []),
    ...(playbook.source ? ["", `Source: ${playbook.source}`] : []),
  ].join("\n");
}

/** @param {Record<string, import("./validatePlaybooks.mjs").Playbook>} playbooks */
export const renderPlaybookList = (playbooks) => Object.entries(playbooks).map(([id, { pickWhen }]) => `${id}\n    ${pickWhen}`).join("\n");
