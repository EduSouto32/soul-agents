// Checks a set of playbooks and returns every error at once. Pure function.
import { roleExists } from "../plan/roles.mjs";
import { returnTargets } from "./flow/repairPhases.mjs";

const ID_FORMAT = /^[a-z0-9]+(-[a-z0-9]+)*$/;
const REQUIRED_TEXTS = ["name", "goal", "pickWhen"];
const OPTIONAL_TEXTS = ["avoidWhen", "saves", "source", "next"];
const PHASE_TEXTS = ["if", "returns", "gate", "limit"];
const WHO = ["lead", "parts", "executor"];
const MAX_PARTS = 8;

/**
 * who: "lead" is the session with the owner; "parts" are parts of the plan, with a role and a suggested count; "executor" is what run.mjs does by itself.
 * chain: each part waits for the previous one. later: its task depends on what came before, so it stays out of the first plan.
 * if: the phase is a branch, which only runs when that is true. continues: it goes on in the branch of the phase before.
 * then: where the branch ends: the next phase when absent, "done", or the id of an earlier phase that always runs.
 * @typedef {{ id: string, who: "lead" | "parts" | "executor", does: string, role?: string, count?: number, chain?: boolean, later?: boolean, if?: string, continues?: boolean, then?: string, returns?: string, gate?: string, limit?: string }} Phase
 * @typedef {{ name: string, goal: string, pickWhen: string, avoidWhen?: string, saves?: string, source?: string, next?: string, phases: Phase[] }} Playbook
 * @param {unknown} data @returns {string[]}
 */
export function playbookErrors(data) {
  if (!isObject(data) || !isObject(data.playbooks)) return ['expected {"playbooks": {"<id>": {...}}}'];
  return Object.entries(data.playbooks).flatMap(([id, playbook]) => {
    if (!ID_FORMAT.test(id)) return [`${JSON.stringify(id)}: use lowercase letters, numbers and hyphens`];
    if (!isObject(playbook)) return [`${id}: expected an object`];
    return [
      ...unknownFields(playbook, [...REQUIRED_TEXTS, ...OPTIONAL_TEXTS, "phases"], id),
      ...REQUIRED_TEXTS.filter((field) => !hasText(playbook[field])).map((field) => `${id}.${field}: write it`),
      ...OPTIONAL_TEXTS.filter((field) => playbook[field] !== undefined && !hasText(playbook[field])).map((field) => `${id}.${field}: text, or leave it out`),
      ...phaseListErrors(playbook.phases, id),
    ];
  });
}

function phaseListErrors(phases, id) {
  if (!Array.isArray(phases) || phases.length === 0) return [`${id}.phases: it needs at least one phase`];
  const ids = phases.map((phase) => phase?.id);
  return phases.flatMap((phase, index) => {
    const where = `${id}.phases[${index}]`;
    if (!isObject(phase)) return [`${where}: expected an object`];
    const errors = unknownFields(phase, ["id", "who", "does", "role", "count", "chain", "later", "continues", "then", ...PHASE_TEXTS], where);
    if (typeof phase.id !== "string" || !ID_FORMAT.test(phase.id)) errors.push(`${where}.id: use lowercase letters, numbers and hyphens`);
    else if (ids.indexOf(phase.id) !== index) errors.push(`${where}.id: "${phase.id}" is repeated`);
    if (!WHO.includes(phase.who)) errors.push(`${where}.who: use ${WHO.join(", ")}`);
    if (!hasText(phase.does)) errors.push(`${where}.does: write what it does`);
    for (const field of PHASE_TEXTS) if (phase[field] !== undefined && !hasText(phase[field])) errors.push(`${where}.${field}: text, or leave it out`);
    for (const field of ["chain", "later", "continues"]) if (phase[field] !== undefined && typeof phase[field] !== "boolean") errors.push(`${where}.${field}: true or false`);
    return [...errors, ...partsErrors(phase, where), ...branchErrors(phases, index, where)];
  });
}

function branchErrors(phases, index, where) {
  const { if: condition, continues, then } = phases[index];
  const errors = [];
  const previous = phases[index - 1];
  if (continues && (condition || !(previous?.if || previous?.continues))) errors.push(`${where}.continues: only right after a phase with a condition, and without one of its own`);
  if (then === undefined) return errors;
  if (!condition && !continues) errors.push(`${where}.then: only a phase with a condition chooses where it goes`);
  else if (phases[index + 1]?.continues) errors.push(`${where}.then: the next phase continues this branch; put it there`);
  else if (then !== "done" && !returnTargets(phases.slice(0, index).filter(isObject), index).includes(then)) errors.push(`${where}.then: "done", or the id of an earlier phase that always runs`);
  return errors;
}

function partsErrors({ who, role, count }, where) {
  if (who !== "parts") return role === undefined && count === undefined ? [] : [`${where}: role and count only apply to who "parts"`];
  const errors = [];
  if (!roleExists(role)) errors.push(`${where}.role: ${JSON.stringify(role)} does not exist`);
  if (!Number.isInteger(count) || count < 1 || count > MAX_PARTS) errors.push(`${where}.count: a whole number from 1 to ${MAX_PARTS}`);
  return errors;
}

const unknownFields = (object, known, where) => Object.keys(object).filter((field) => !known.includes(field)).map((field) => `${where}.${field}: unknown field`);
const isObject = (value) => typeof value === "object" && value !== null && !Array.isArray(value);
const hasText = (value) => typeof value === "string" && value.trim() !== "";
