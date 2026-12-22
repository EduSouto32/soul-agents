// Test only: phases with the fields the flowchart reads.
export const phase = (id, fields = {}) => ({ id, who: "lead", does: id, ...fields });
/** Two questions: the first has a branch of two phases, the second goes back. */
export const TWO_QUESTIONS = Object.freeze([phase("plan"), phase("read", { if: "unknown" }), phase("settle", { continues: true }), phase("build"), phase("fix", { if: "it failed", then: "build" })]);
