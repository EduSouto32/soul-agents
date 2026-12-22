// A record with calls, for the report tests: part "a" was done with a fix, "b" waits for the owner.
export const usageOf = (costUsd, input = 100) => ({ costUsd, tokens: { input, cacheRead: 0, cacheWrite: 0, output: 0 } });

const call = (part, executor, step, usage, attempt = 1) => ({ part, attempt, executor, step, start: "2026-01-01T00:00:00.000Z", end: "2026-01-01T00:01:05.000Z", usage });

export const recordForTest = (changes = {}) => ({
  id: "20260101-000000-abc123", objective: "Cancel orders.", status: "incomplete", reason: null, start: "2026-01-01T00:00:00.000Z", end: "2026-01-01T01:00:00.000Z",
  parts: [
    { id: "a", role: "rule", state: "done", attempts: 1, executor: "implementer", summary: "ok" },
    { id: "b", role: "front", state: "awaiting-review", attempts: 1, executor: "implementer", switchReason: "Gemini at the quota limit", summary: "review: FAILED\nsee | the log", log: "b.log" },
  ],
  calls: [
    call("a", "implementer", "work", usageOf(1)), call("a", "reviewer", "review", usageOf(0.25)), call("a", "implementer", "fix", usageOf(0.5)),
    call("b", "gemini", "work", usageOf(null)),
  ],
  ...changes,
});
