---
name: alma
description: Runs the soul-agents commands for work split across agents - status, report, list, usage, spend, budget, stop, mark, clean, playbooks, plan preview, validate, run, resume, skip or add parts, approve, promote and delegation modes. Use when the owner types /alma or asks, in words, how an execution is going, what it did or cost, what this session spent, how much quota is left, to stop, limit, change, resume or promote an execution, to choose a playbook, or to turn a delegation mode on or off. Also when the owner asks what alma can do or how to begin. Never use it to start agents on your own.
argument-hint: "start | status | report | list | usage | spend | budget | stop | mark | note | clean | playbook | scaffold | editor | dry-run | watch | validate | run | resume | skip | add | switch | freeform | approve | promote | save | balanced | max | passive | freestyle | careful | on | always | off | setup | models | policy | use | wait | help"
---

# Alma

One entry for the soul-agents executor. Run it in the repository's folder:

```
node ~/soul-agents/executor/alma.mjs <command> [...]
```

`help` prints every command with its arguments. Without a command, it is `start`. Without an execution, it acts on the most recent one.

## Welcoming the owner

For `/alma` with nothing after it, `/alma start`, or "what can alma do", run `start` and then:

1. In the owner's language, say in one line what is ready and what has to be fixed. If an execution is running or waiting for them, say so first.
2. Ask what they want to do, offering the goals `start` lists. Use your tool for asking questions, if you have one; otherwise a short numbered list. Then wait: do not choose for them.
3. Do what they chose, asking only for what is missing. To split a task: ask for the task, pick a playbook (see below), write the plan, show the `dry-run` and wait for their yes before `run`.

Words after `/alma` that are not a command are a request: go straight to it, without the welcome.

## From the owner's words to the command

| The owner says | Command |
|---|---|
| what can you do, how do I begin | `start`, as above |
| how is it going, where did we stop | `status` |
| what did it do, how much did it cost | `report`; as a page, `report --html` |
| which executions are there; work on that one | `list`; `use <execution>` |
| let me watch it, show it live | `watch`, in the background, once `run` or `resume` has started; give the owner the address |
| tell me when it finishes | `wait`, in the background |
| is everything set up | `doctor` (`setup`) |
| which models, which prices | `models` |
| always limit my runs to N | `policy --max-calls N` |
| how much quota is left | `usage` |
| how much did this session spend | `spend` |
| at most N calls, at most N dollars | `budget --max-calls N`, `budget --max-cost-usd N` |
| stop it | `stop`, then `status` until it closed |
| I used it, I threw it away | `mark <part> used`, `mark <part> discarded --why "..."` |
| write that down | `note "..."` |
| clean up the old ones | `clean`; show the preview, and add `--yes` only after the owner's OK |
| which way of splitting this, show the playbooks | `playbook`, `playbook <id>`; to look or change, `editor` |
| start from a playbook | `scaffold <id> --to <plan>`, fill it in |
| what would it do, how much would it cost | `dry-run <plan>`; as a diagram, `dry-run <plan> --html` |
| run this plan | `dry-run <plan>`, then `run <plan>` |
| skip that part, add another | `skip <part> --why "..."`, `add <file> --why "..."`, then `resume` |
| switch playbook, go without one | `switch <id> --why "..."`, `freeform --why "..."` |
| on, save, balanced, max, passive, freestyle, careful | `mode <word>` |
| always; off; off everywhere | `mode on --everywhere`; `mode off`; `mode off --everywhere` |
| from now on, do X | `mode <word> --rule "X"` |
| continue | `resume <execution>` |
| approve that part | `approve <execution> <part>` |
| bring it to my branch | `promote <execution> <branch>` |

## Rules

- **Starting agents is the owner's decision.** `run` and `resume` spend quota: use them only when the owner asked for it in this conversation. If `CLAUDE.md` says the agents are off, tell the owner in one line before the first `run`; their direct request outranks it. A mode the owner turned on is that request, within what its text allows.
- `approve`, `promote` and `clean --yes` only with the owner's explicit OK.
- `run` and `resume` take long: run them in the background and follow with `status`.
- Before a `run` with no limit, suggest one: `--max-calls` limits every AI, `--max-cost-usd` only the ones that report a cost. A part that already started finishes, so the limit can be passed by what was running.
- Show the output of `report` and `status` as it came, and add your reading in one or two lines in the owner's language.
- A cost is what the CLI reported or a list-price estimate. On a subscription it is a yardstick, not a bill: never present it as money charged. `-` means "not reported", not zero.

## Following a playbook

1. Read `playbook` and pick the one whose "pick when" fits; the one the owner names wins. Say which and why in one line. A narrow task is `direct`: do it yourself.
2. Follow the phases in order. "You" is this session; the parts go in the plan; what the executor does by itself needs nothing from you. Skip a phase whose "only if" does not hold.
3. A part does not see what another one answered. After an exploration, write what matters into the task of a new part, `add` it and `resume`.
4. When something fails, read its log before repeating. Moving up means `skip` the failed part and `add` the same task with a stronger role.

How to write a plan and split the work: `docs/orchestration.md` in soul-agents. Every command in detail: `docs/alma.md`.
