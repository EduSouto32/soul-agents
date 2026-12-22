# soul-agents

One standard for all your AI agents, in any account and on any machine.

If you use several agents (Claude in more than one account, Codex, Gemini, Copilot), each keeps its own global instructions file, and each starts from zero. soul-agents is the single source: a `CLAUDE.md` with an engineering and design standard, support agents, and a script that copies all of it to every installed tool and keeps it up to date by itself.

The standard here is opinionated (world-class, one responsibility per file, CQRS, features on the front end, tests alongside code). Use it as is or change it in your fork.

It also brings **alma**, which splits a big task across several AI agents and checks what they deliver: [in English](#alma) · [em português](#alma-em-português).

## Alma

*[Leia em português](#alma-em-português)*

Alma splits a big task across several AI agents, checks what each one delivers, and hands you one result to accept. Gemini takes the volume, Claude takes what cannot go wrong and reviews, and OpenCode and Codex help when they are installed. You decide when it starts, how much it may spend and whether the result enters your branch.

Use it for work that splits into independent parts: a feature with screen, rule and tests, a refactoring across many files, an audit. For a change of a few lines, ask your agent directly: splitting would cost more.

### How it works

```mermaid
flowchart LR
  A[Your task] --> B[Plan: small parts]
  B --> C[Preview: who, calls, cost]
  C -->|you approve| D[Each part runs in its own worktree]
  D --> E[The project's check]
  E --> F[Review by Claude, when asked]
  F --> G[Integration branch]
  G -->|you promote| H[Your branch]
```

1. **Plan.** The task becomes a JSON file with small parts. Each part says what to do, when it is done, which files are its own and which parts it waits for.
2. **Preview.** You see who would take each part, how many calls and, once the repository has past executions to compare with, the estimated cost. Nothing is spent yet.
3. **Run.** Parts that do not depend on each other run at the same time, each in its own copy of the repository (a Git worktree), so they do not get in each other's way.
4. **Check.** A part that writes only counts as ready if the project's own check (tests, build) passes. With `review: true`, Claude also reviews the diff; a part that fails goes back once to be fixed, and if it still does not pass, it waits for you.
5. **Promote.** What passed is joined in a separate branch. Yours changes only when you promote, as a single commit. Alma never pushes.

### Start

You need Node 22+, Git and soul-agents [installed](#use-your-own-soul-agents), with these CLIs logged in: `claude` and `agy` (Gemini). `opencode` and `codex` are optional. `doctor` says what is missing.

In Claude Code, inside your project, ask in your own words or use `/alma`:

> /alma doctor
>
> Split this task with alma: add discount coupons to the checkout. Show me the plan before running.
>
> How is it going? · Stop it · How much did it cost?

Or in any terminal:

```bash
alias alma='node ~/soul-agents/executor/alma.mjs'   # optional, to type less

alma doctor                                    # is everything ready?
alma editor                                    # see the ways to split work
alma scaffold plan-execute --to plan.json      # write the first plan, then fill it in
alma dry-run plan.json --html                  # see it before spending
alma run plan.json --max-calls 20              # run it, with a limit
alma watch                                     # follow it live, from another terminal
alma report                                    # what each part did and spent
alma promote <execution> <branch>              # take the result
```

A small plan, with a screen that waits for the rule:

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

Every field is explained in [Execution plan](#execution-plan).

### Who does what

You give each part a role, and the role picks the AI:

| Role | For | Runs on | When its quota ends |
|---|---|---|---|
| `explore` | Reading and finding, without writing | Gemini and OpenCode, taking turns | OpenCode, then Codex |
| `front` | Screens and components | Gemini | Codex, then Claude |
| `mechanical` | CRUD, docs, simple tests, repetitive changes | Gemini | Codex, then Claude |
| `rule` | Business rules, data, integrations | Claude | waits |
| `data-tests` | Tests where an error loses data | Claude | waits |

The quota of each AI is read before each wave of parts, and an AI at 80% counts as at its limit. To choose one yourself, among the ones of the role, put `"executor": "codex"` in the part.

### Commands

All of them are `/alma <command>` in Claude, or `alma <command>` with the alias above. Only `run` and `resume` start agents.

| Command | What it does |
|---|---|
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

### Good to know

- **Playbooks** are eleven recipes for kinds of work, such as "explore, then build" or "audit many similar items". They guide whoever writes the plan; they do not run by themselves.
- **Modes** are off by default: nothing is delegated unless you ask. `mode passive`, `save`, `balanced` and `max` allow more and more; `freestyle` only suggests.
- **Limits:** `--max-calls`, `--max-cost-usd` and `--max-parallel` hold a run; `policy` sets them for every run.
- **Costs** are what each CLI reports. `-` means it did not report, not that it was free. On a subscription, the number is a comparison, not a bill.
- **Safety:** each AI works under restrictions of its own, and paths to keys and `.env` files are refused in a plan. These are not a wall around the whole machine: the details of each one are in [Execution plan](#execution-plan).
- **Records** (plan, logs, report) stay in `<repo>.executions/`, next to your repository, never inside it.

The [full guide](docs/alma.md) has every option, the pages, the playbooks and the modes one by one.

## Alma em português

*[Read in English](#alma)*

A alma divide uma tarefa grande entre várias IAs, confere o que cada uma entrega e te devolve um resultado só, para você aceitar ou não. O Gemini faz o volume, o Claude faz o que não pode dar errado e revisa, e o OpenCode e o Codex ajudam quando estão instalados. Você decide quando começa, quanto pode gastar e se o resultado entra na sua branch.

Use em trabalho que dá para separar em partes independentes: uma funcionalidade com tela, regra e testes, uma refatoração em muitos arquivos, uma auditoria. Para mudar poucas linhas, peça direto ao seu agente: dividir sairia mais caro.

### Como funciona

```mermaid
flowchart LR
  A[Sua tarefa] --> B[Plano: partes pequenas]
  B --> C[Prévia: quem, chamadas, custo]
  C -->|você aprova| D[Cada parte roda na sua worktree]
  D --> E[Verificação do projeto]
  E --> F[Revisão do Claude, quando pedida]
  F --> G[Branch de integração]
  G -->|você promove| H[Sua branch]
```

1. **Plano.** A tarefa vira um arquivo JSON com partes pequenas. Cada parte diz o que fazer, quando está pronta, quais arquivos são dela e por quais partes ela espera.
2. **Prévia.** Você vê quem faria cada parte, quantas chamadas e, quando o repositório já tem execuções anteriores para comparar, o custo estimado. Nada foi gasto ainda.
3. **Execução.** As partes que não dependem uma da outra rodam ao mesmo tempo, cada uma na sua própria cópia do repositório (uma worktree do Git), para uma não atrapalhar a outra.
4. **Conferência.** Uma parte que escreve só conta como pronta se a verificação do próprio projeto (testes, build) passar. Com `review: true`, o Claude também revisa a mudança; a parte reprovada volta uma vez para correção e, se ainda não passar, espera a sua decisão.
5. **Promoção.** O que passou é reunido numa branch separada. A sua só muda quando você promove, em um único commit. A alma nunca faz push.

### Como começar

Você precisa do Node 22+, do Git e do soul-agents [instalado](#use-your-own-soul-agents), com estes programas logados: `claude` e `agy` (Gemini). `opencode` e `codex` são opcionais. O `doctor` diz o que falta.

No Claude Code, dentro do seu projeto, peça com as suas palavras ou use `/alma`:

> /alma doctor
>
> Divida esta tarefa com a alma: colocar cupom de desconto no checkout. Me mostre o plano antes de rodar.
>
> Como está indo? · Pode parar · Quanto custou?

Ou em qualquer terminal:

```bash
alias alma='node ~/soul-agents/executor/alma.mjs'   # opcional, para digitar menos

alma doctor                                    # está tudo pronto?
alma editor                                    # ver os jeitos de dividir o trabalho
alma scaffold plan-execute --to plan.json      # escrever o primeiro plano e depois preencher
alma dry-run plan.json --html                  # ver antes de gastar
alma run plan.json --max-calls 20              # rodar, com um limite
alma watch                                     # acompanhar ao vivo, em outro terminal
alma report                                    # o que cada parte fez e gastou
alma promote <execução> <branch>               # levar o resultado
```

Um plano pequeno, com uma tela que espera a regra ficar pronta:

```json
{
  "format": 1,
  "objective": "Cupom de desconto no checkout",
  "check": "npm test",
  "parts": [
    {
      "id": "coupon-rule",
      "role": "rule",
      "task": "Crie a regra que aplica um cupom ao total do pedido. Recuse cupom vencido.",
      "done": "Testes cobrem cupom válido, vencido e inexistente.",
      "files": ["src/coupons/"],
      "review": true
    },
    {
      "id": "coupon-field",
      "role": "front",
      "task": "Coloque o campo de cupom no checkout, com os estados de carregando e de erro.",
      "done": "O total muda quando um cupom válido é aplicado.",
      "files": ["src/features/checkout/"],
      "dependsOn": ["coupon-rule"]
    }
  ]
}
```

| Campo | O que é |
|---|---|
| `format` | Sempre `1`: a versão do formato do plano. |
| `objective` | O objetivo da entrega. |
| `check` | O comando que prova que o projeto continua funcionando. |
| `id` | O nome da parte: letras minúsculas, números e hífens. |
| `role` | O papel, que define qual IA faz (veja abaixo). |
| `task` | O que fazer, em até 15 linhas. |
| `done` | Como saber que ficou pronto. |
| `files` | Os arquivos ou pastas que só esta parte mexe. Obrigatório para quem escreve. |
| `startPaths` | Até 3 caminhos por onde começar a ler. Opcional. |
| `dependsOn` | As partes que precisam terminar antes. Opcional. |
| `review` | `true` para o Claude revisar. Obrigatório em `rule` e `data-tests`. |
| `executor` | A IA que você quer, entre as que o papel aceita. Opcional. |

### Quem faz o quê

Você dá um papel a cada parte, e o papel escolhe a IA:

| Papel | Para quê | Quem faz | Quando a cota acaba |
|---|---|---|---|
| `explore` | Ler e procurar, sem escrever | Gemini e OpenCode, alternando | OpenCode, depois Codex |
| `front` | Telas e componentes | Gemini | Codex, depois Claude |
| `mechanical` | CRUD, documentação, testes simples, mudanças repetitivas | Gemini | Codex, depois Claude |
| `rule` | Regras de negócio, dados, integrações | Claude | espera |
| `data-tests` | Testes em que um erro perde dados | Claude | espera |

A cota de cada IA é lida antes de cada leva de partes, e a IA que chegou a 80% conta como no limite. Para escolher você mesmo, entre as que o papel aceita, coloque `"executor": "codex"` na parte.

### Comandos

Todos são `/alma <comando>` no Claude, ou `alma <comando>` com o atalho acima. Só `run` e `resume` iniciam agentes.

| Comando | O que faz |
|---|---|
| **Planejar** | |
| `playbook` | Lista os jeitos prontos de dividir o trabalho, ou mostra um. |
| `editor` | Mostra esses jeitos como fluxogramas no navegador, para ver e mudar. |
| `scaffold` | Escreve o primeiro plano de um playbook. |
| `validate` | Confere um plano e lista todos os erros. |
| `dry-run` | Mostra quem faria cada parte, as chamadas e o custo. `--html` desenha. |
| **Rodar** | |
| `run` | Roda o plano. |
| `watch` | Mostra a execução ao vivo no navegador. |
| `wait` | Só volta quando ela parar. |
| `stop` | Para a execução e guarda o que está pronto. |
| `resume` | Continua uma que parou. |
| `budget` | Mostra ou muda os limites, mesmo com ela rodando. |
| **Acompanhar** | |
| `status` | Em que pé está e o que fazer agora. |
| `report` | O que cada parte fez e gastou. `--html` abre uma página. |
| `list` | As execuções deste repositório. |
| `use` | Escolhe em qual delas os próximos comandos agem. |
| `spend` | Quanto a sessão atual do Claude gastou. |
| `usage` | Quanto da cota de cada IA já foi usado. |
| **Decidir** | |
| `approve` | Aceita uma parte que espera por você. |
| `promote` | Leva o resultado para a sua branch. |
| `skip` | Tira partes de uma execução parada. |
| `add` | Coloca partes novas nela. |
| `switch` | Passa a seguir outro playbook. |
| `freeform` | Continua sem playbook. |
| `mark` | Registra se uma parte valeu o que custou. |
| `note` | Escreve uma decisão no relatório. |
| `clean` | Lista as execuções antigas já promovidas; `--yes` apaga os registros. |
| **Configurar** | |
| `doctor` | Confere se os programas estão instalados e logados. |
| `models` | Qual modelo faz cada papel, e os preços usados. |
| `policy` | Os limites com que toda execução começa nesta máquina. |
| `mode` | Quanto pode ser delegado sem te perguntar. |

### Bom saber

- **Playbooks** são onze receitas para tipos de trabalho, como "explorar e depois construir" ou "auditar muitos itens parecidos". Eles orientam quem escreve o plano; não rodam sozinhos.
- **Modos** vêm desligados: nada é delegado sem você pedir. `mode passive`, `save`, `balanced` e `max` liberam cada vez mais; `freestyle` só sugere.
- **Limites:** `--max-calls` (chamadas), `--max-cost-usd` (custo) e `--max-parallel` (partes ao mesmo tempo) seguram uma execução; `policy` define os de todas.
- **Custos** são os que cada programa informa. `-` quer dizer que ele não informou, não que foi de graça. Em assinatura, o número serve para comparar, não é uma cobrança.
- **Segurança:** cada IA trabalha com restrições próprias, e caminhos de chaves e arquivos `.env` são recusados no plano. Isso não isola a máquina inteira: os detalhes de cada uma estão em [Execution plan](#execution-plan).
- **Registros** (plano, logs, relatório) ficam em `<repo>.executions/`, ao lado do seu repositório, nunca dentro dele.

O [guia completo](docs/alma.md), em inglês, traz todas as opções, as páginas, os playbooks e os modos um a um.

## What is here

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

## How it looks on a machine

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

## Use your own soul-agents

Requires Node 22+ and Git.

1. Fork this repository and clone your fork to `~/soul-agents`:

   ```bash
   git clone https://github.com/<you>/soul-agents.git ~/soul-agents
   cd ~/soul-agents
   node install.mjs
   ```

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

## Execution plan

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
- Who runs: Gemini through `agy`, with the model fixed per mode in `executor/adapters/agy/agyModels.mjs` (Hydrogen for reading, Neon for writing); OpenCode through `opencode` in private mode (read-only, fixed private model, no terminal, writes, network or secret reads, with an isolated `XDG_CONFIG_HOME` in a temporary folder deleted at the end; no system sandbox: a change that shows in the part folder's `git status` fails the part, but a file ignored by Git or outside that folder does not show up); Codex through `codex exec`, with the model fixed in `executor/adapters/codex/codexModel.mjs`, in its own sandbox and without the owner's config (see the [alma guide](docs/alma.md#who-runs-the-parts)); and the implementer, the tester and the reviewer through `claude` in restricted mode, with only the plan's `check` and read-only git in the terminal. What Claude receives as its standard is a copy of `CLAUDE.md`, written to a temporary system folder and deleted at the end, whether it finished normally or was interrupted (if removal fails, it only warns, and the result and exit code stay as they are).
- Automatic review, for parts with `review: true`: the reviewer reads the diff after the `check` and marks each finding as blocking or not. Only what makes the part fail its task or `done`, loses data, opens a security hole or breaks the standard in its files is blocking; improvements and requests to touch files outside its files are notes and do not fail it. `PASSED` (with or without notes) joins the part to the integration. `FAILED`, which requires a blocking finding, sends the part back once to the same executor to fix only those findings, and then goes through a re-review that judges only them and what the fix introduced. Anything else (`NOT_PROVEN`, a second failure, a response outside the format) puts the part in `awaiting-review`, with the worktree kept for you to inspect.
- The quota is read before each wave and applies per AI. With Gemini at its limit, the `explore` parts that would go to it switch to OpenCode, then Codex, and `front` and `mechanical` switch to Codex, then the implementer (if no backup is available, the part waits). A Codex at its own limit is skipped. With Claude at its limit, `rule`, `data-tests` and any part with `review: true` wait, while the rest of Gemini and OpenCode continues. With both at the limit, everything waits, including OpenCode. Anything depending on a part pending because of the quota also waits; if some part is pending for quota reasons and the others are ready, it exits with code 3. With `--ignore-limit`, the quota is not read at all: no part waits or switches executor because of quota.
- Each attempt records in the record `executor` (who ran it) and `switchReason` (the reason for a quota switch or unavailable OpenCode, or `null` with no switch, including the normal alternation in `explore`) when it enters `running`, and moves them to `history` if the part restarts. The backups are optional: if one cannot be set up, the executor warns and carries on without it.
- One command at a time per run: a lock in its folder refuses a second one.
- Waves are not written by hand: they come from `dependsOn`. Each part enters the first wave after the ones it waits for.
- Two parts that can run together (neither waits for the other, not even indirectly) do not touch the same file, even if they fall in different waves.
- Cycles, duplicate ids, unknown fields, absolute paths or paths with `..`, and secret files (`.env`, keys and certificates) are refused. All errors are reported at once.

`alma` runs these same scripts, with the same arguments and exit codes (see [Alma](#alma)).

### Calling an AI directly

For a one-off task, without a plan:

```
node ~/soul-agents/executor/call.mjs <gemini|opencode|codex> --mode <read|implement|public> --task <file> [--folder <folder>]
```

It uses the same adapters as the plan, with no other model in between. `implement` is for Gemini and Codex, and refuses the main checkout: it asks for a worktree. `public` is OpenCode-only, with a model that logs what it receives: it runs in a fresh clone of the repository, and only if the GitHub API answers 200 without credentials, or in an empty folder, to read the web. A task containing a secret of a known format is refused. The output shows the answer, the STATUS, the changed files and the record path, which lives in the system's temporary folder. Exit codes: 0 `DONE`, 1 the AI failed or did not finish, 2 wrong usage or refused before running.

### Resume, approve and promote

An execution is the name of its folder in `<repo>.executions/`, and the commands run in the same repository as `run.mjs`:

```
node ~/soul-agents/executor/resume.mjs <execution> [--redo <part>]... [--ignore-limit]
node ~/soul-agents/executor/approve.mjs <execution> <part>
node ~/soul-agents/executor/promote.mjs <execution> <branch> [--message <file>]
```

- **Resume** continues an execution that stopped due to failure, blocking, quota, interruption or a dead process, using the plan saved in it. What is ready does not run again; what failed or got blocked runs in a new worktree, and the previous attempt's worktree is kept for inspection. A part in `awaiting-review` runs again only with `--redo`. If the part already ran before, the resume reuses the last `executor` and `switchReason` recorded in the record, as long as the role still allows it, it is available and has room (without jumping the wait when both are at the limit or when review would need Claude at its limit); otherwise it chooses again by the current quota. `--ignore-limit` must be passed again on resume if you want to ignore the quota there, and it is recorded in `resumes`. With everything ready, it runs only the final `check`. The exit codes are those of `run.mjs`.
- **Approve** is your decision on a part in `awaiting-review`: it joins the integration with exactly the commit that passed the `check`, without the loose changes in the worktree. Then `resume` carries on with the rest. Exit: 0 approved, 1 could not join, 2 refused.
- **Promote** takes the integration of a finished execution into the checked-out branch, as one commit, with your identity and the repository's hooks. It requires a clean tree. If the branch moved since the start, the `check` runs first on the result of the join. If a hook refuses, the state goes to a stash and the tree goes back to what it was. It does not push or delete branches. Exit: 0 promoted or nothing to promote, 1 `check`, hook or infrastructure failure, 2 refused.

## Changing the standard

Edit `CLAUDE.md` (or an agent in `agents/`; then run `node executor/generateAgents.mjs` to update `claude/agents/`, which `npm test` checks), run `npm test`, and commit and push. On other machines, a `git pull` in `~/soul-agents` is enough: the next Claude session spreads the change.

To add an agent to a machine: one line in `standards/targets.mjs`.

New skill: a folder in `skills/` with a `SKILL.md`. Only what serves any project goes here; what belongs to one project stays in that project's `.claude/skills`.

## License

MIT. See [LICENSE](LICENSE). The playbooks are adapted from alethe-orchestrate-skill, also MIT: see [the notice](executor/playbooks/NOTICE).
