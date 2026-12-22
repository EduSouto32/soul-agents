<div align="center">
  <img src="./docs/assets/soul.png" alt="" width="112">
  <h1>soul-agents · alma</h1>
  <p><b>Divida uma tarefa grande entre as suas IAs e aceite só o que foi conferido.</b><br>Gemini, Claude, OpenCode e Codex trabalham em paralelo. Você aprova o plano e o resultado.</p>
  <p>
    <a href="https://github.com/EduSouto32/soul-agents/actions/workflows/tests.yml"><img alt="tests" src="https://github.com/EduSouto32/soul-agents/actions/workflows/tests.yml/badge.svg?branch=main"></a>
    <a href="./LICENSE"><img alt="Licença MIT" src="https://img.shields.io/badge/licen%C3%A7a-MIT-7c4dff?style=flat-square"></a>
    <img alt="Node 22+" src="https://img.shields.io/badge/node-22%2B-1f9d57?style=flat-square">
    <img alt="Windows, macOS, Linux" src="https://img.shields.io/badge/plataforma-Windows%20%7C%20macOS%20%7C%20Linux-555?style=flat-square">
  </p>
  <p><a href="./README.md">English</a> · <b>Português (BR)</b></p>
</div>

## Instalação

Você precisa do [Node 22+](https://nodejs.org) e do Git.

```bash
git clone https://github.com/EduSouto32/soul-agents.git ~/soul-agents
node ~/soul-agents/install.mjs
```

Isso coloca o `/alma` no Claude Code e também faz do [padrão de engenharia](#o-padrão) deste repositório as instruções globais dos seus agentes. Para usar um padrão seu, faça antes um fork e clone o seu fork.

## Primeiros passos

Dentro do seu projeto, no Claude Code:

1. **`/alma`** diz quais IAs estão prontas, mostra o que dá para fazer e pergunta o que você quer. Você precisa do `claude` e do `agy` (Gemini) logados; `opencode` e `codex` são opcionais.
2. **Peça o trabalho com as suas palavras:** "divida com a alma: colocar cupom de desconto no checkout, e me mostre o plano antes".
3. **Olhe o plano** e diga sim. Nada roda antes disso.
4. **`/alma watch`** abre o trabalho ao vivo no navegador. `/alma stop` para tudo.
5. **`/alma report`** conta o que cada parte fez e quanto custou.
6. **"Leve para a minha branch"** traz o resultado em um commit só. A alma nunca faz push.

<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="./docs/assets/drawings/how-it-works-pt-dark.svg">
    <img src="./docs/assets/drawings/how-it-works-pt-light.svg" alt="Você pede cupom de desconto. O trabalho vira um plano de partes pequenas, com quem faz cada uma, as chamadas e o custo. Depois que você aprova, o Claude faz a regra do cupom, o Gemini faz o campo do cupom, e OpenCode e Codex exploram e cobrem, cada parte na sua cópia do projeto. O resultado passa pelos testes do projeto e pela revisão do Claude, e entra na sua branch em um commit só quando você promove" width="900">
  </picture>
</p>

**Quando vale a pena?** Quando o trabalho se separa em partes independentes: uma funcionalidade com tela, regra e testes, uma refatoração em muitos arquivos, uma auditoria. Para mudar poucas linhas, peça direto ao seu agente: dividir sairia mais caro.

## Veja antes, veja durante

**Antes de gastar qualquer coisa**, o `dry-run --html` desenha o plano: quem faz cada parte, o que espera o quê e quantas chamadas. As partes da mesma leva (wave) rodam ao mesmo tempo.

<p align="center">
  <img src="./docs/assets/screens/dry-run.png" alt="Um plano com cinco partes em três levas: ler o checkout; depois a regra do cupom e a área administrativa; depois o campo do cupom e a documentação; e a verificação final. Cada parte mostra o papel, a IA e o modelo" width="620">
</p>

**Enquanto roda**, o `watch` mostra o mesmo desenho ao vivo.

<p align="center">
  <img src="./docs/assets/screens/watch.gif" alt="O mesmo plano rodando: as partes passam de pendente para trabalhando, conferindo e revisando, e pronta, com as chamadas e o custo de cada uma" width="620">
</p>

<p align="center"><sub>Dados de exemplo. As telas são em inglês.</sub></p>

## Toda parte é conferida

Cada parte trabalha na sua própria cópia do repositório (uma worktree do Git), para uma não atrapalhar a outra, e só conta como pronta quando a verificação do próprio projeto passa.

<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="./docs/assets/drawings/life-of-a-part-pt-dark.svg">
    <img src="./docs/assets/drawings/life-of-a-part-pt-light.svg" alt="A IA trabalha só nos arquivos da parte dela. Depois roda a verificação do projeto: se não passar, a parte para e o resume tenta de novo. Quando o plano pede, o Claude revisa: um problema faz a parte voltar para correção uma vez, e se ainda não estiver certo ela espera por você. A parte pronta entra no resultado" width="900">
  </picture>
</p>

## Quem faz o quê

Cada parte tem um papel, e o papel escolhe a IA:

| Papel | Para quê | Quem faz |
|---|---|---|
| `explore` | Ler e procurar, sem escrever | Gemini e OpenCode, alternando |
| `front` | Telas e componentes | Gemini |
| `mechanical` | CRUD, documentação, testes simples, mudanças repetitivas | Gemini |
| `rule` | Regras de negócio, dados, integrações | Claude, sempre com revisão |
| `data-tests` | Testes em que um erro perde dados | Claude, sempre com revisão |

A cota de cada IA é lida antes de cada leva. Aos 80%, a próxima assume:

<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="./docs/assets/drawings/quota-pt-dark.svg">
    <img src="./docs/assets/drawings/quota-pt-light.svg" alt="Telas e trabalho repetitivo começam no Gemini, depois vão para o Codex e depois para o Claude. Explorar o código alterna entre Gemini e OpenCode, depois fica no OpenCode e depois vai para o Codex. Regras, dados e revisão começam no Claude e esperam a cota dele voltar" width="900">
  </picture>
</p>

Para escolher você mesmo, entre as que o papel aceita, coloque `"executor": "codex"` na parte.

## O plano

Seu agente escreve para você, e dá para escrever ou mudar à mão. É um arquivo JSON:

<details>
<summary><b>Um exemplo pequeno: uma tela que espera a regra ficar pronta</b></summary>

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
| `role` | O papel, que define qual IA faz. |
| `task` | O que fazer, em até 15 linhas. |
| `done` | Como saber que ficou pronto. |
| `files` | Os arquivos ou pastas que só esta parte mexe. Obrigatório para quem escreve. |
| `startPaths` | Até 3 caminhos por onde começar a ler. Opcional. |
| `dependsOn` | As partes que precisam terminar antes. Opcional. |
| `review` | `true` para o Claude revisar. Obrigatório em `rule` e `data-tests`. |
| `executor` | A IA que você quer, entre as que o papel aceita. Opcional. |

</details>

Todas as regras estão em [Execution plan](docs/execution-plan.md), em inglês.

## Playbooks

Jeitos prontos de dividir um tipo de trabalho. Eles orientam quem escreve o plano; não rodam sozinhos.

| Playbook | Use quando |
|---|---|
| `direct` | A tarefa é pequena e clara, até uns 3 arquivos |
| `plan-execute` | Uma funcionalidade é feita em passos, um depois do outro |
| `scout-then-build` | O código é desconhecido: muito para ler, pouco para escrever |
| `parallel-worktrees` | Os módulos são independentes, com arquivos separados |
| `plan-big-execute-small` | Há até umas 10 coisas independentes para ler ou conferir |
| `audit-at-scale` | Há dezenas ou centenas de itens parecidos |
| `cascade` | A mudança é mecânica e tem verificação automática |
| `advisor-escalation` | A tarefa é longa e mecânica, com poucas decisões difíceis |
| `best-of-n` | A correção é difícil e importante a ponto de pagar várias tentativas |
| `review-gate` | Uma mudança pronta precisa de revisão antes da branch principal |
| `complete` | Qualquer outro caso: ele se adapta a cada parte |

`/alma editor` abre todos como fluxogramas, para ver, simular a cota e mudar:

<p align="center">
  <img src="./docs/assets/screens/editor.png" alt="O playbook scout-then-build como fluxograma: o resumo, três exploradores, a pergunta se dois relatos discordam, e o plano. Um menu escolhe a cota a simular" width="820">
</p>

## Comandos

No Claude, digite depois de `/alma`, ou peça com as suas palavras. Em qualquer terminal: `node ~/soul-agents/executor/alma.mjs <comando>`. Só `run` e `resume` iniciam agentes.

| Comando | O que faz |
|---|---|
| **Começar** | |
| `start` | Diz o que está pronto e o que dá para fazer, e pergunta o que você quer. Só `/alma` faz o mesmo. |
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

As opções de cada um estão no [guia completo](docs/alma.md), em inglês.

## Bom saber

- **Vem desligada.** Nada é delegado sem você pedir. O `mode` libera mais, de `passive` (tarefas pequenas) até `max`.
- **Você define o teto:** `--max-calls` (chamadas), `--max-cost-usd` (custo) e `--max-parallel` (partes ao mesmo tempo) seguram uma execução; `policy` define os de todas.
- **O custo é o que cada IA informa.** `-` quer dizer que ela não informou, não que foi de graça. Em assinatura, serve para comparar, não é uma cobrança.
- **A proteção tem limites.** Cada IA trabalha com restrições próprias, e um plano não pode apontar para chaves nem arquivos `.env`, mas isso não isola a máquina inteira. [O que cada uma pode fazer](docs/execution-plan.md), em inglês.
- **Seu repositório fica limpo:** o plano, os logs e o relatório ficam em `<repo>.executions/`, ao lado dele.

## O padrão

O soul-agents também é um padrão único de engenharia e design para todos os seus agentes. O Claude em várias contas, o Codex, o Gemini e o Copilot têm cada um o seu arquivo de instruções; aqui existe um só, o [`CLAUDE.md`](CLAUDE.md), copiado para cada ferramenta instalada e atualizado sozinho. Ele tem opinião própria: mude no seu fork.

<details>
<summary><b>O que há em cada pasta</b></summary>

| Pasta | O que é |
|---|---|
| `CLAUDE.md` | O padrão: qualidade de código, design, fluxo dos agentes e as leis de trabalho. |
| `skills/` | Skills que servem para qualquer projeto, inclusive a `alma`, ligadas ao Claude, Codex, Gemini e Copilot. |
| `agents/` | A origem dos agentes: `explorer`, `implementer`, `reviewer` e `tester`. Edite aqui. |
| `claude/agents/` | Os mesmos agentes no formato do Claude Code, gerados. Não edite. |
| `docs/` | O guia da alma, o formato do plano e o fluxo dos agentes. |
| `standards/` | O instalador e a sincronização, que roda a cada sessão. |
| `executor/` | O motor da alma. |
| `install.mjs` | Prepara uma máquina nova. |

</details>

<details>
<summary><b>O que o instalador faz, e como usar o seu fork</b></summary>

1. Faça um fork, clone o seu fork em `~/soul-agents` e rode `node install.mjs` nele.
2. Ajuste o `CLAUDE.md` ao seu padrão, rode `npm test` e envie para o seu fork.

O instalador faz o `~/.claude/CLAUDE.md` importar o soul-agents, liga a pasta de agentes e roda a sincronização, que depois roda sozinha a cada sessão do Claude. **Nada que já existia é apagado:** o que estava no caminho vira `<nome>.before-soul-agents-<data>-<hora>`. Rodar de novo é seguro.

Use **um clone só**, e sempre a pasta principal dele, nunca uma worktree. No dia a dia, só o Windows foi usado de verdade; os testes rodam em Windows, Linux e Mac.

</details>

<details>
<summary><b>Como mudar o padrão</b></summary>

Edite o `CLAUDE.md`, ou um agente em `agents/` (e rode `node executor/generateAgents.mjs`), rode `npm test` e envie. Nas outras máquinas, basta um `git pull` em `~/soul-agents`: a próxima sessão do Claude espalha a mudança.

</details>

## Licença

MIT. Veja [LICENSE](LICENSE). Os playbooks são adaptados do [alethe-orchestrate-skill](https://github.com/Kc1t/alethe-orchestrate-skill), também MIT ([aviso](executor/playbooks/NOTICE)), e o README dele inspirou este. Os desenhos usam a fonte Patrick Hand, sob a [SIL Open Font License](docs/assets/drawings/patrick-hand.LICENSE.txt).
