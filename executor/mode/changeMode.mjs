// The rules of turning a mode on, off or stricter. Pure functions over the stored modes.
import { GOALS } from "./modes.mjs";

const DEFAULT_GOAL = "balanced";

/**
 * The mode in force in a project, or null when it is off.
 * @param {import("./modeFile.mjs").Modes} modes @param {string | null} project null outside a repository
 */
export function effectiveMode(modes, project) {
  const mode = (project !== null && modes.projects[project]) || modes.everywhere;
  return mode && mode.goal !== "off" ? mode : null;
}

/**
 * @param {import("./modeFile.mjs").Modes} modes
 * @param {{ word: string, project: string | null, rule?: string }} change word: a goal, "on", "careful" or "off"; project null: everywhere
 * @returns {import("./modeFile.mjs").Modes}
 */
export function changeMode(modes, { word, project, rule }) {
  if (word === "off") return turnOff(modes, project);
  const current = effectiveMode(modes, project) ?? { goal: DEFAULT_GOAL, careful: false, rules: [] };
  const mode = {
    goal: Object.hasOwn(GOALS, word) ? word : current.goal,
    careful: word === "careful" || current.careful,
    rules: rule && !current.rules.includes(rule) ? [...current.rules, rule] : current.rules,
  };
  return project === null ? { ...modes, everywhere: mode } : { ...modes, projects: { ...modes.projects, [project]: mode } };
}

/** Off everywhere forgets every project; off in one project holds even with a mode on everywhere. */
function turnOff(modes, project) {
  if (project === null) return { everywhere: null, projects: {} };
  const { [project]: _removed, ...others } = modes.projects;
  return { ...modes, projects: modes.everywhere ? { ...others, [project]: { goal: "off", careful: false, rules: [] } } : others };
}
