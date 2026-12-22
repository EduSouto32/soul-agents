<div align="center">
  <img src="./docs/assets/soul.png" alt="" width="112">
  <h1>soul-agents · alma</h1>
  <p><b>Split a big task across your AI agents, and accept only what was checked.</b><br>Gemini, Claude, OpenCode and Codex work in parallel. You approve the plan and the result.</p>
  <p>
    <a href="https://github.com/EduSouto32/soul-agents/actions/workflows/tests.yml"><img alt="tests" src="https://github.com/EduSouto32/soul-agents/actions/workflows/tests.yml/badge.svg?branch=main"></a>
    <a href="./LICENSE"><img alt="MIT license" src="https://img.shields.io/badge/license-MIT-7c4dff?style=flat-square"></a>
    <img alt="Node 22+" src="https://img.shields.io/badge/node-22%2B-1f9d57?style=flat-square">
    <img alt="Windows, macOS, Linux" src="https://img.shields.io/badge/platform-Windows%20%7C%20macOS%20%7C%20Linux-555?style=flat-square">
  </p>
  <p><b>English</b> · <a href="./README.pt-BR.md">Português (BR)</a></p>
</div>

## Install

You need [Node 22+](https://nodejs.org) and Git.

```bash
git clone https://github.com/EduSouto32/soul-agents.git ~/soul-agents
node ~/soul-agents/install.mjs
```

This gives you `/alma` in Claude Code, and also makes the [engineering standard](#the-standard) of this repository the global instructions of your agents. To use a standard of your own, fork it first and clone your fork.

## Getting started

Inside your project, in Claude Code:

1. **`/alma`** says which AIs are ready, shows what you can do and asks what you want. You need `claude` and `agy` (Gemini) logged in; `opencode` and `codex` are optional.
2. **Ask for the work, in your own words:** "split this with alma: add discount coupons to the checkout, and show me the plan first".
3. **Look at the plan** and say yes. Nothing runs before that.
4. **`/alma watch`** opens the work live in the browser. `/alma stop` stops it.
5. **`/alma report`** says what each part did and what it cost.
6. **"Take it to my branch"** brings the result as one commit. Alma never pushes.

<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="./docs/assets/drawings/how-it-works-en-dark.svg">
    <img src="./docs/assets/drawings/how-it-works-en-light.svg" alt="You ask for discount coupons. The work becomes a plan of small parts, with who does each one, the calls and the cost. After you approve, Claude does the coupon rule, Gemini the coupon field, and OpenCode and Codex explore and back up, each part in its own copy of the project. The result goes through the project's tests and Claude's review, and enters your branch as one commit when you promote it" width="900">
  </picture>
</p>

**When is it worth it?** When the work splits into independent parts: a feature with screen, rule and tests, a refactoring across many files, an audit. For a change of a few lines, ask your agent directly: splitting would cost more.

## See it before, see it during

**Before spending anything**, `dry-run --html` draws the plan: who takes each part, what waits for what and how many calls. Parts in the same wave run at the same time.

<p align="center">
  <img src="./docs/assets/screens/dry-run.png" alt="A plan with five parts in three waves: read the checkout; then the coupon rule and the admin area; then the coupon field and the docs; and a final check. Each part shows its role, the AI and the model" width="620">
</p>

**While it runs**, `watch` shows the same drawing live.

<p align="center">
  <img src="./docs/assets/screens/watch.gif" alt="The same plan running: the parts go from pending to working, checking and reviewing, and done, with the calls and the cost of each one" width="620">
</p>

<p align="center"><sub>Example data.</sub></p>

## Every part is checked

Each part works in its own copy of the repository (a Git worktree), so one does not get in the way of another, and only counts as ready when the project's own check passes.

<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="./docs/assets/drawings/life-of-a-part-en-dark.svg">
    <img src="./docs/assets/drawings/life-of-a-part-en-light.svg" alt="The AI works only on the files of its part. Then the project's check runs: if it fails, the part stops and resume tries again. When the plan asks, Claude reviews: a problem sends it back to be fixed once, and if it is still not right it waits for you. A ready part joins the result" width="900">
  </picture>
</p>

## Who does what

Each part has a role, and the role picks the AI:

| Role | For | Who does it |
|---|---|---|
| `explore` | Reading and finding, without writing | Gemini and OpenCode, taking turns |
| `front` | Screens and components | Gemini |
| `mechanical` | CRUD, docs, simple tests, repetitive changes | Gemini |
| `rule` | Business rules, data, integrations | Claude, always reviewed |
| `data-tests` | Tests where an error loses data | Claude, always reviewed |

The quota of each AI is read before each wave. At 80%, the next one takes over:

<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="./docs/assets/drawings/quota-en-dark.svg">
    <img src="./docs/assets/drawings/quota-en-light.svg" alt="Screens and repetitive work start on Gemini, then go to Codex, then to Claude. Exploring alternates between Gemini and OpenCode, then stays on OpenCode, then goes to Codex. Rules, data and review start on Claude and wait until its quota is back" width="900">
  </picture>
</p>

To choose one yourself, among the ones of the role, put `"executor": "codex"` in the part.

## The plan

Your agent writes it for you, and you can write or change it by hand. It is a JSON file:

<details>
<summary><b>A small example: a screen that waits for the rule</b></summary>

```json
{
  "format": 1,
  "objective": "Discount coupons in the checkout",
  "check": "npm test",
  "parts": [
    {
      "id": "coupon-rule",
      "role": "rule",
      "task": "Create the rule that applies a coupon to the order total. Refuse an expired coupon.",
      "done": "Tests cover a valid, an expired and an unknown coupon.",
      "files": ["src/coupons/"],
      "review": true
    },
    {
      "id": "coupon-field",
      "role": "front",
      "task": "Add the coupon field to the checkout, with loading and error states.",
      "done": "The total changes when a valid coupon is applied.",
      "files": ["src/features/checkout/"],
      "dependsOn": ["coupon-rule"]
    }
  ]
}
```

| Field | What it is |
|---|---|
| `format` | Always `1`: the version of the plan's format. |
| `objective` | The goal of the delivery. |
| `check` | The command that proves the project still works. |
| `id` | The part's name: lowercase letters, numbers and hyphens. |
| `role` | The role, which picks the AI. |
| `task` | What to do, in up to 15 lines. |
| `done` | How to know it is ready. |
| `files` | The files or folders only this part touches. Required for those that write. |
| `startPaths` | Up to 3 paths to start reading from. Optional. |
| `dependsOn` | The parts that must finish first. Optional. |
| `review` | `true` for Claude to review it. Required in `rule` and `data-tests`. |
| `executor` | The AI you want, among the ones of the role. Optional. |

</details>

Every rule is in [Execution plan](docs/execution-plan.md).

## Playbooks

Ready-made ways to split a kind of work. They guide whoever writes the plan; they do not run by themselves.

| Playbook | Use it when |
|---|---|
| `direct` | The task is narrow and clear, up to about 3 files |
| `plan-execute` | One feature is built in sequential steps |
| `scout-then-build` | The code is unfamiliar: much to read, little to write |
| `parallel-worktrees` | The modules are independent, with separate files |
| `plan-big-execute-small` | There are up to about 10 independent things to read or check |
| `audit-at-scale` | There are dozens or hundreds of similar items |
| `cascade` | The change is mechanical and has an automatic check |
| `advisor-escalation` | The task is long and mechanical, with a few hard decisions |
| `best-of-n` | The fix is hard and important enough to pay for several attempts |
| `review-gate` | A finished change needs a review before the main branch |
| `complete` | Anything else: it adapts to each part |

`/alma editor` opens them as flowcharts, to look at, simulate a quota and change:

<p align="center">
  <img src="./docs/assets/screens/editor.png" alt="The scout-then-build playbook as a flowchart: brief, three scouts, a question about whether two reports disagree, and the plan. A menu chooses the quota to simulate" width="820">
</p>

## Commands

In Claude, type them after `/alma`, or ask in your own words. In any terminal: `node ~/soul-agents/executor/alma.mjs <command>`. Only `run` and `resume` start agents.

| Command | What it does |
|---|---|
| **Begin** | |
| `start` | Says what is ready and what you can do, and asks what you want. `/alma` alone does the same. |
| **Plan** | |
| `playbook` | Lists the ready-made ways to split work, or shows one. |
| `editor` | Shows them as flowcharts in the browser, to look at and change. |
| `scaffold` | Writes the first plan of a playbook. |
| `validate` | Checks a plan and lists every error. |
| `dry-run` | Shows who would run each part, the calls and the cost. `--html` draws it. |
| **Run** | |
| `run` | Runs the plan. |
| `watch` | Shows it live in the browser. |
| `wait` | Returns when it stops. |
| `stop` | Stops it and keeps what is ready. |
| `resume` | Continues one that stopped. |
| `budget` | Shows or changes its limits, even while it runs. |
| **Follow** | |
| `status` | Where it stands and what to do next. |
| `report` | What each part did and spent. `--html` opens a page. |
| `list` | The executions of this repository. |
| `use` | Chooses which one the next commands act on. |
| `spend` | What the current Claude session spent. |
| `usage` | How much of each AI's quota is used. |
| **Decide** | |
| `approve` | Accepts a part that waits for you. |
| `promote` | Takes the result to your branch. |
| `skip` | Takes parts out of a stopped execution. |
| `add` | Puts new parts in it. |
| `switch` | Follows another playbook from here on. |
| `freeform` | Goes on without a playbook. |
| `mark` | Records whether a part was worth its cost. |
| `note` | Writes a decision into the report. |
| `clean` | Lists old promoted executions; `--yes` deletes their records. |
| **Set up** | |
| `doctor` | Checks that the CLIs are installed and logged in. |
| `models` | Which model runs each role, and the prices used. |
| `policy` | The limits every run on this machine starts with. |
| `mode` | How much may be delegated without asking you. |

The options of each one are in the [full guide](docs/alma.md).

## Good to know

- **It starts off.** Nothing is delegated unless you ask. `mode` allows more, from `passive` (small units) to `max`.
- **You set the ceiling:** `--max-calls`, `--max-cost-usd` and `--max-parallel` hold a run; `policy` sets them for all.
- **Costs are what each AI reports.** `-` means it did not report, not that it was free. On a subscription, it is a comparison, not a bill.
- **Safety has limits.** Each AI works under restrictions of its own, and a plan cannot point at keys or `.env` files, but this is not a wall around the whole machine. [What each one can do](docs/execution-plan.md).
- **Your repository stays clean:** the plan, the logs and the report live in `<repo>.executions/`, next to it.

## The standard

soul-agents is also one engineering and design standard for all your agents. Claude in several accounts, Codex, Gemini and Copilot each keep their own instructions file; here there is a single [`CLAUDE.md`](CLAUDE.md), copied to every tool installed and kept up to date by itself. It is opinionated: change it in your fork.

<details>
<summary><b>What is in each folder</b></summary>

| Folder | What it is |
|---|---|
| `CLAUDE.md` | The standard: code quality (one responsibility per file, CQRS, front end by feature, tests in `__tests__/`), design, agent workflow, one session per topic, and the working laws (done means proven, surgical changes, backup before destructive operations). |
| `skills/` | Generic skills (backend use case, front-end feature, screen design with the habits to avoid, screen review, interface motion and its audit, and `alma`), linked into Claude, Codex, Gemini/Antigravity and Copilot. What belongs to one project stays in that project. |
| `agents/` | The source of the agents, in a neutral format (`name`, `description`, `tools`, `size`): `explorer`, `implementer`, `reviewer`, `tester`. Edit them here. |
| `docs/` | Operational detail that does not need to be in every message: the agent workflow (`docs/orchestration.md`), read on demand, and the guide to `alma` (`docs/alma.md`). |
| `claude/agents/` | The agents in Claude Code format, generated from `agents/` by `executor/generateAgents.mjs`. Do not edit. |
| `standards/` | The sync and the installer: they generate the copies, link the Claude accounts, and run at every session. |
| `executor/` | The soul-agents' own orchestration executor: the plan format and its validator, the agent generator, direct calls to Gemini, OpenCode and Codex, and the commands that run a plan with them and Claude, with automatic review, resume, approve and promote the result. `alma.mjs` is the one entry to all of it. |
| `install.mjs` | Prepares a new machine. |

</details>

<details>
<summary><b>How it looks on a machine</b></summary>

```
~/soul-agents/CLAUDE.md  ──────────────►  single source
   │
   ├─ Claude Code (outside Orca and each Orca profile)
   │     CLAUDE.md = @~/soul-agents/CLAUDE.md      agents/ ─► ~/soul-agents/claude/agents
   │     skills/<name> ─► ~/soul-agents/skills/<name> (also in Codex, Gemini and Copilot)
   │     SessionStart runs standards/sync.mjs
   │
   ├─ Codex, Gemini/Antigravity, Copilot, Qwen, Cursor, Windsurf (whichever are installed)
   │     generated copy of CLAUDE.md
```

Claude imports the files directly. Other agents cannot import, so they get a copy marked as generated, rebuilt whenever the source changes. A hand-written instructions file is never overwritten: the script warns and leaves it alone. Each generated copy carries, on its first line, a signature (hash) of its own content. A copy someone edited after generation, or an old hand-made copy of the standard (without the mark), is updated, but first the whole file is moved to `<name>.before-soul-agents-<date>-<time>`, because it may hold a hand-written passage. Every write goes through a temporary file, so a file is never left half-written. If `CLAUDE.md` is empty or too short (truncated file, half-finished merge), nothing is synced.

</details>

<details>
<summary><b>What the installer does, and using your own fork</b></summary>

1. Fork this repository, clone your fork to `~/soul-agents` and run `node install.mjs` in it.
2. Adjust `CLAUDE.md` to your standard, run `npm test`, and commit and push to your fork.

Use **one clone only**. `install.mjs` links `~/.claude/CLAUDE.md` to the clone you ran it from. Opening Claude inside a second soul-agents clone makes `CLAUDE.md` load twice in every message (the imported one and the project's). Work in the clone the installer linked, or run the installer from the clone you want to keep and delete the other.

The installer:

1. makes `~/.claude/CLAUDE.md` import soul-agents;
2. links `~/.claude/agents` to the soul-agents folder;
3. runs the sync, which from then on runs by itself at every Claude session.

Nothing that already existed is deleted: what was in the way goes to `<name>.before-soul-agents-<date>-<time>`, with a counter if that name exists. Running it again is safe: a `~/.claude/CLAUDE.md` that already imports soul-agents only gets the import line fixed, and what you wrote in it stays. A machine from before the English names gets `~/memoria` renamed to `~/memory` on the next sync; if both exist, the sync warns and touches neither.

Always install and sync from the clone's main folder, never from a worktree: every account would then point to a folder that disappears when the worktree is removed. Both scripts refuse to run in a worktree.

Orca profiles are found in each system's app data folder (`%APPDATA%` on Windows, `~/Library/Application Support` on Mac, `~/.config` on Linux). Tests run on Windows, Linux and Mac on every push (GitHub Actions). In daily use, only Windows has really been used.

API keys stay out of here.

</details>

<details>
<summary><b>Changing the standard</b></summary>

Edit `CLAUDE.md` (or an agent in `agents/`; then run `node executor/generateAgents.mjs` to update `claude/agents/`, which `npm test` checks), run `npm test`, and commit and push. On other machines, a `git pull` in `~/soul-agents` is enough: the next Claude session spreads the change.

To add an agent to a machine: one line in `standards/targets.mjs`.

New skill: a folder in `skills/` with a `SKILL.md`. Only what serves any project goes here; what belongs to one project stays in that project's `.claude/skills`.

The drawings of this page come from `docs/assets/drawings/`: after changing one, run `node docs/assets/drawings/writeDrawings.mjs`.

</details>

## License

MIT. See [LICENSE](LICENSE). The playbooks are adapted from [alethe-orchestrate-skill](https://github.com/Kc1t/alethe-orchestrate-skill), also MIT ([notice](executor/playbooks/NOTICE)), whose README inspired this one. The drawings use the Patrick Hand font, under the [SIL Open Font License](docs/assets/drawings/patrick-hand.LICENSE.txt).
