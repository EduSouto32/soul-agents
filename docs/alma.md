# Alma

Alma splits a delivery across AI agents and shows what they do, what they did and what it cost. It is one command over the soul-agents executor:

```
node ~/soul-agents/executor/alma.mjs <command>
```

In Claude, `/alma <command>`, or the same thing in your own words ("how is it going?", "stop it"): the `alma` skill picks the command. Run it inside the project's repository. `help` prints every command with its arguments; without a command, it is `start`.

Only `run` and `resume` start agents. Everything else reads, or changes only alma's own records, except `approve` and `promote`, which take work into a branch.

## From a task to your branch

1. **Choose how to split it.** `editor` shows the playbooks as flowcharts; `playbook` lists them as text.
2. **Write the plan.** `scaffold <playbook> --to plan.json` writes the first version to fill in. The format is in the [execution plan](execution-plan.md).
3. **Look before spending.** `dry-run plan.json --html` draws the plan: who takes each part, what it waits for, how many calls.
4. **Run it.** `run plan.json --max-calls 20`.
5. **Watch it.** `watch` shows the same drawing live; `status` says it in a few lines.
6. **Decide.** `report` says what each part did and spent. `approve` accepts a part that waits for you; `skip` and `add` change the plan; `resume` goes on.
7. **Take the result.** `promote <execution> <branch>` puts it in your branch as one commit. It never pushes.

## Commands

A command acts on the most recent execution, or on the one chosen with `use`. Those that change the parts or the notes take another one with `--in <execution>`.

### Begin

| Command | What it does |
|---|---|
| `start` | Says what is ready, shows the last execution and what you can do. In Claude, it then asks what you want. |

### Plan

| Command | What it does |
|---|---|
| `playbook [<id>]` | Lists the playbooks, or shows one. `--install <file>` puts yours in use. |
| `editor` | Opens the playbooks as flowcharts, to look at and change. |
| `scaffold <playbook>` | Writes the first plan of a playbook. `--parts <n>` sets how many parts, `--to <file>` saves it, never over a file that exists. |
| `validate <plan>` | Checks a plan and reports every error at once. |
| `dry-run <plan>` | Who would take each part with the quota of now, how many calls, and the cost, estimated from the past executions of the repository. `--html` draws it. |

### Run

| Command | What it does |
|---|---|
| `run <plan>` | Runs the plan. `--max-calls`, `--max-cost-usd` and `--max-parallel` limit it; `--base <ref>` chooses where it starts; `--ignore-limit` does not read the quota. |
| `watch [<execution>]` | Shows the running execution live in the browser, until it ends. |
| `wait [<execution>]` | Returns when the execution stops, or after `--minutes`. |
| `stop [<execution>]` | Ends the agents, keeps what is ready and closes the record, so `resume` can go on. |
| `resume <execution>` | Continues one that stopped. `--redo <part>` does a part again. |
| `budget [<execution>]` | Shows or changes the limits, also while it runs. A part that already started finishes, review included. |

### Follow and account

| Command | What it does |
|---|---|
| `status [<execution>]` | Where it stands and what to do next. |
| `report [<execution>]` | What each part did and spent. `--html` opens it as a page, with the calls over time; `--json` gives the data. |
| `list` | The executions of the repository. |
| `use <execution>` | Makes the next commands act on it, until another one starts. |
| `spend` | What the current Claude session spent, with its subagents apart, at the prices in `executor/spend/prices.json`. A model that is not there stays out of the sum and is announced. |
| `usage` | How much of Claude's, Gemini's and Codex's quota is used. |

### Decide and change course

| Command | What it does |
|---|---|
| `approve <execution> <part>` | Accepts a part that waits for you. |
| `promote <execution> <branch>` | Takes the result to the branch. |
| `skip <part>...` | Takes out parts that are not ready. Refuses if another part waits for them; their spend and worktrees stay. |
| `add <file>` | Puts in one part, or a list of them. The whole plan is validated again. |
| `switch <playbook>` | Follows another playbook from here on. The parts stay as they are. |
| `freeform` | Goes on without a playbook. |
| `mark <part> <used\|partial\|discarded>` | Tells, in the report, the spend that was worth it from the one thrown away. |
| `note <text>` | Records a decision in the report. |
| `clean` | Shows the executions promoted more than 14 days ago; `--yes` deletes their records and logs. What is running, unfinished, not promoted or still has a worktree stays. |

`skip` and `add` need an execution that is not running and was not promoted. `skip`, `add`, `switch` and `freeform` take `--why "..."`, which goes into the report.

### Set up

| Command | What it does |
|---|---|
| `doctor` | Whether the CLIs are installed and logged in. Also `setup` and `probe`. |
| `models` | Which model runs each role, and the prices used in the estimates. |
| `policy` | The limits every run on this machine starts with. What `run` receives wins. |
| `mode [<mode>]` | How much may be delegated without asking. |

## The pages

Three commands draw instead of printing. `--no-open` writes the page, or starts the server, without opening the browser. The files need nothing from the network.

- **`editor`**: a playbook as a flowchart. Click a question to follow its other answer; choose a quota to see who would take each phase, by the same rule the executor uses; click a phase to change it. It downloads your changes, and `playbook --install <file>` puts them in use.
- **`dry-run <plan> --html`**: the plan before it runs, one row per wave. Click a part to read its whole task.
- **`watch`**: the same drawing while it runs. Each part shows what it is doing (working, checking and reviewing, done, failed), and its details show the answer and the log.

`watch` serves the page to this machine only, on an address with a random key. The page cannot change anything, and the server ends with the execution.

## Who runs the parts

| Role | Runs on | When its quota ends |
|---|---|---|
| `explore` | Gemini and OpenCode, taking turns | OpenCode, then Codex |
| `front`, `mechanical` | Gemini | Codex, then Claude (`implementer`) |
| `rule` | Claude (`implementer`) | waits |
| `data-tests` | Claude (`tester`) | waits |
| review | Claude (`reviewer`) | waits |

`models` shows the model of each one. OpenCode and Codex are optional: without them, the next one in the list takes over.

A part of the plan can choose, among the ones of its role: `"executor": "codex"`. It then runs only there: with that quota at its limit the part waits, and if the CLI is not ready the plan is refused.

**Codex** (OpenAI) needs `codex` installed and logged in (`codex login`). It runs in its own sandbox: reading writes nothing; writing stays in the part's folder and a temporary one of its own; its commands have no network and cannot change `.git`. The sandbox does not stop it from reading files elsewhere on the machine: the prompt forbids it, as with the others. Your `config.toml`, MCP servers and hooks stay out. It reports tokens, not cost. Its quota depends on your plan; on the free one it is a single 30-day window, so prefer it as the reserve.

## Playbooks

A playbook is a guide to split a kind of work: its phases, who does each one, and what to do when one fails.

| Playbook | Pick it when |
|---|---|
| `complete` | You want one default that adapts to each unit. |
| `direct` | The task is narrow and clear, up to about 3 files. |
| `plan-execute` | One feature built in sequential steps. |
| `plan-big-execute-small` | Read-heavy work with up to about 10 independent units: auditing modules, checking facts, triaging logs. |
| `scout-then-build` | Unfamiliar code with much to read and little to write. |
| `advisor-escalation` | A long, mostly mechanical task with a few hard calls. |
| `cascade` | A mechanical change with an automatic check: tests, types or a linter. |
| `parallel-worktrees` | Truly independent modules, with separate files and agreed interfaces. |
| `best-of-n` | A hard, ambiguous, high-stakes fix, where paying several times over is acceptable. |
| `review-gate` | A finished diff before it reaches the main branch. |
| `audit-at-scale` | Dozens or hundreds of similar items: endpoints, migrations, dependencies. |

The executor does not follow a playbook by itself: the orchestrator, your Claude session, does. The plan's optional `playbook` field only carries it to the report.

A part does not see what another one answered. When the work depends on an exploration, the orchestrator reads the answer, writes it into the task of a new part, puts it in with `add` and resumes.

Your playbooks win over the bundled ones with the same id. Besides its texts, a phase may have:

- `if`: it is a branch, which runs only when that is true;
- `continues`: it goes on in the branch of the phase before it;
- `then`: where the branch ends: `"done"`, or the id of an earlier phase that always runs. Without it, the next phase.

## Modes

By default, agents start only when you ask. `mode` changes that for one repository, or for all with `--everywhere`, and the session-start hook reminds the session of it.

| Mode | What it allows |
|---|---|
| `passive` | Only small bounded units, at most 2 at a time without asking. |
| `save` | The lightest role that can do each unit, and a budget on every run. |
| `balanced` | Delegates only when a playbook says it pays. |
| `max` | Delegates every bounded unit, in parallel, with a review of everything that writes. |
| `freestyle` | Starts no agents; only suggests a cheaper or better route. |

`careful` can go with any of them, `--rule "..."` adds a rule of yours, and `mode off` ends it.

## Costs

Every call to an AI goes into the record (part, attempt, who, step, time and usage), also when it fails. Tokens and cost are what each CLI reported: `-` is not reported, never zero, and `+` marks a sum with calls missing. On a subscription, the cost is a yardstick, not a bill.

## Where things are

- `<repo>.executions/<execution>/`, next to the repository: the plan, the record, the logs, the report page.
- `~/.soul-agents/`: your preferences, modes and playbooks, and the pages of `editor` and `dry-run`. `SOUL_AGENTS_HOME` changes the place.

Exit codes: 0 done, 1 unexpected failure, 2 wrong usage or refused. `run`, `resume`, `validate`, `approve`, `promote` and `usage` keep the ones of their own scripts, described in the [execution plan](execution-plan.md).
