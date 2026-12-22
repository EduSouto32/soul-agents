// Drops what an edit left without sense: a branch that continues nothing, a return to a phase that is gone, moved down or has a condition.
// Pure function.

/** @param {import("../validatePlaybooks.mjs").Phase[]} phases @returns {import("../validatePlaybooks.mjs").Phase[]} */
export function repairPhases(phases) {
  const inBranch = [];
  return phases.map((phase, index) => {
    const { continues, then, ...rest } = phase;
    const keepsBranch = Boolean(continues) && !phase.if && inBranch[index - 1] === true;
    inBranch.push(Boolean(phase.if) || keepsBranch);
    const keepsThen = inBranch[index] && (then === "done" || returnTargets(phases, index).includes(then));
    return { ...rest, ...(keepsBranch && { continues }), ...(keepsThen && { then }) };
  });
}

/** The phases before this one that always run: the only ones a branch may go back to. @returns {string[]} */
export const returnTargets = (phases, index) => phases.slice(0, index).filter((phase) => !phase.if && !phase.continues).map((phase) => phase.id);
