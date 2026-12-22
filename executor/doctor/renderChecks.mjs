// The checks as text. Pure function.
const LABELS = Object.freeze({ ok: "ok     ", warning: "warning", missing: "MISSING" });

/** @param {import("./checkTools.mjs").Check[]} checks */
export function renderChecks(checks) {
  const missing = checks.filter((check) => check.status === "missing").length;
  return [
    ...checks.map(({ name, status, detail }) => `${LABELS[status]}  ${name}: ${detail}`),
    "", missing === 0 ? "Ready to run." : `${missing} to fix before running.`,
  ].join("\n");
}
