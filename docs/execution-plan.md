# Execution plan

A delivery split across agents becomes a JSON plan, and the validator checks the workflow rules before any part runs:

```bash
node executor/validate.mjs plan.json
```

The full example is in `executor/plan/example.json`. Each part has `id`, `role`, `task` (up to 15 lines), `done` (the done criterion) and, depending on the role, `files` (the files or folders that belong only to it; a folder covers everything below it), `startPaths` (up to 3 paths), `dependsOn`, `review` and `executor` (to choose who runs it, among the ones of its role). The plan carries `format` (always `1`), the `objective` and the project's `check`.

To run a plan, inside the project repository:

```
node ~/soul-agents/executor/run.mjs plan.json [--base <ref>] [--ignore-limit] [--max-calls <n>] [--max-cost-usd <n>] [--max-parallel <n>]
```

Each wave runs up to 8 parts at once, each in its own worktree. What passes the `check` is joined on the branch `soul-agents/<execution>/_integration`; your branch changes only when you choose to promote. Who runs each part and the review are described below. The record (`execution.json`) and the logs live in `<repo>.executions/<execution>/`, next to the repository. Exit codes: 0 all ready, 1 something failed, got blocked or was interrupted, 2 wrong usage or plan refused, 3 stopped by the quota (`--ignore-limit` does not read the quota and is recorded in the record), 4 stopped by the budget.

- The role says who executes, as in the table in `CLAUDE.md`: `explore` alternates in plan order between Gemini and OpenCode (without OpenCode available, it stays with Gemini); `front` and `mechanical` go to Gemini; `rule` goes to the implementer; `data-tests` goes to the tester. Codex, when it is ready, is the first reserve of `front` and `mechanical` and the second of `explore`; a part can also choose it with `executor`. Read-only parts declare no files. For `rule` and `data-tests`, where an error loses data, `review: true` is required.
- Who runs: Gemini through `agy`, with the model fixed per mode in `executor/adapters/agy/agyModels.mjs` (Hydrogen for reading, Neon for writing); OpenCode through `opencode` in private mode (read-only, fixed private model, no terminal, writes, network or secret reads, with an isolated `XDG_CONFIG_HOME` in a temporary folder deleted at the end; no system sandbox: a change that shows in the part folder's `git status` fails the part, but a file ignored by Git or outside that folder does not show up); Codex through `codex exec`, with the model fixed in `executor/adapters/codex/codexModel.mjs`, in its own sandbox and without the owner's config (see the [alma guide](alma.md#who-runs-the-parts)); and the implementer, the tester and the reviewer through `claude` in restricted mode, with only the plan's `check` and read-only git in the terminal. What Claude receives as its standard is a copy of `CLAUDE.md`, written to a temporary system folder and deleted at the end, whether it finished normally or was interrupted (if removal fails, it only warns, and the result and exit code stay as they are).
- Automatic review, for parts with `review: true`: the reviewer reads the diff after the `check` and marks each finding as blocking or not. Only what makes the part fail its task or `done`, loses data, opens a security hole or breaks the standard in its files is blocking; improvements and requests to touch files outside its files are notes and do not fail it. `PASSED` (with or without notes) joins the part to the integration. `FAILED`, which requires a blocking finding, sends the part back once to the same executor to fix only those findings, and then goes through a re-review that judges only them and what the fix introduced. Anything else (`NOT_PROVEN`, a second failure, a response outside the format) puts the part in `awaiting-review`, with the worktree kept for you to inspect.
- The quota is read before each wave and applies per AI. With Gemini at its limit, the `explore` parts that would go to it switch to OpenCode, then Codex, and `front` and `mechanical` switch to Codex, then the implementer (if no backup is available, the part waits). A Codex at its own limit is skipped. With Claude at its limit, `rule`, `data-tests` and any part with `review: true` wait, while the rest of Gemini and OpenCode continues. With both at the limit, everything waits, including OpenCode. Anything depending on a part pending because of the quota also waits; if some part is pending for quota reasons and the others are ready, it exits with code 3. With `--ignore-limit`, the quota is not read at all: no part waits or switches executor because of quota.
- Each attempt records in the record `executor` (who ran it) and `switchReason` (the reason for a quota switch or unavailable OpenCode, or `null` with no switch, including the normal alternation in `explore`) when it enters `running`, and moves them to `history` if the part restarts. The backups are optional: if one cannot be set up, the executor warns and carries on without it.
- One command at a time per run: a lock in its folder refuses a second one.
- Waves are not written by hand: they come from `dependsOn`. Each part enters the first wave after the ones it waits for.
- Two parts that can run together (neither waits for the other, not even indirectly) do not touch the same file, even if they fall in different waves.
- Cycles, duplicate ids, unknown fields, absolute paths or paths with `..`, and secret files (`.env`, keys and certificates) are refused. All errors are reported at once.

`alma` runs these same scripts, with the same arguments and exit codes (see the [alma guide](alma.md)).

## Calling an AI directly

For a one-off task, without a plan:

```
node ~/soul-agents/executor/call.mjs <gemini|opencode|codex> --mode <read|implement|public> --task <file> [--folder <folder>]
```

It uses the same adapters as the plan, with no other model in between. `implement` is for Gemini and Codex, and refuses the main checkout: it asks for a worktree. `public` is OpenCode-only, with a model that logs what it receives: it runs in a fresh clone of the repository, and only if the GitHub API answers 200 without credentials, or in an empty folder, to read the web. A task containing a secret of a known format is refused. The output shows the answer, the STATUS, the changed files and the record path, which lives in the system's temporary folder. Exit codes: 0 `DONE`, 1 the AI failed or did not finish, 2 wrong usage or refused before running.

## Resume, approve and promote

An execution is the name of its folder in `<repo>.executions/`, and the commands run in the same repository as `run.mjs`:

```
node ~/soul-agents/executor/resume.mjs <execution> [--redo <part>]... [--ignore-limit]
node ~/soul-agents/executor/approve.mjs <execution> <part>
node ~/soul-agents/executor/promote.mjs <execution> <branch> [--message <file>]
```

- **Resume** continues an execution that stopped due to failure, blocking, quota, interruption or a dead process, using the plan saved in it. What is ready does not run again; what failed or got blocked runs in a new worktree, and the previous attempt's worktree is kept for inspection. A part in `awaiting-review` runs again only with `--redo`. If the part already ran before, the resume reuses the last `executor` and `switchReason` recorded in the record, as long as the role still allows it, it is available and has room (without jumping the wait when both are at the limit or when review would need Claude at its limit); otherwise it chooses again by the current quota. `--ignore-limit` must be passed again on resume if you want to ignore the quota there, and it is recorded in `resumes`. With everything ready, it runs only the final `check`. The exit codes are those of `run.mjs`.
- **Approve** is your decision on a part in `awaiting-review`: it joins the integration with exactly the commit that passed the `check`, without the loose changes in the worktree. Then `resume` carries on with the rest. Exit: 0 approved, 1 could not join, 2 refused.
- **Promote** takes the integration of a finished execution into the checked-out branch, as one commit, with your identity and the repository's hooks. It requires a clean tree. If the branch moved since the start, the `check` runs first on the result of the join. If a hook refuses, the state goes to a stash and the tree goes back to what it was. It does not push or delete branches. Exit: 0 promoted or nothing to promote, 1 `check`, hook or infrastructure failure, 2 refused.
