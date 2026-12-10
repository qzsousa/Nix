# Guia — cards no GitHub Issues

Guia adaptador do [workflow](../workflow.md) para projetos cujo quadro
(`{{TICKET_TOOL}}`) é o GitHub Issues do repositório `{{TICKET_PROJECT}}`. O
protocolo é o mesmo: estados, portões, PR, carimbos e registros não mudam. Este
guia diz **somente** como cada operação que o workflow descreve no quadro é
feita no GitHub Issues.

## Acesso

- CLI `{{CODE_HOST_CLI}}` (`gh`) autenticado na conta do operador humano
  (`gh auth status`). Não há MCP de quadro: toda operação usa `gh issue`,
  `gh label` e `gh api` com `--repo {{TICKET_PROJECT}}`.
- Toda escrita sai na conta do operador humano que controla os agentes. Não use
  outra conta, token alheio nem conta compartilhada.
- Se `gh auth status` falhar ou o repositório não existir no GitHub, pare e
  informe o bloqueio; não opere o quadro pela tela como substituto.

## Equivalências

| Workflow (quadro) | GitHub Issues |
|---|---|
| key do card | `NIX-<n>`, onde `<n>` é o número da issue (padrão `{{CARD_KEY_PATTERN}}`). Use essa forma em branch, título de PR, mensagens e `.agent-runtime/NIX-<n>/`. |
| link do card | `https://github.com/{{TICKET_PROJECT}}/issues/<n>` |
| tipo (história, bug, tarefa) | label `type:story`, `type:bug`, `type:task` |
| responsável | `assignees` com o login do operador; confirme com `gh api user --jq .login` e com o operador antes do primeiro claim — nunca adivinhe |
| status | label `status:*` (seção Status); exatamente uma por issue aberta |
| iteração ativa | milestone aberto marcado pelo operador como atual; sem milestone, não há iteração e isso é registrado |
| comentário | `gh issue comment <n> --body-file <arquivo>` |
| anexo de evidência | imagem embutida no comentário (seção Evidência) |
| vínculo entre cards | referência `#<n>` no corpo/comentário; sub-issues quando habilitadas |
| vínculo com o PR | `Refs #<n>` no corpo do PR (nunca `Closes`/`Fixes`: fechar a issue no merge é decisão do operador) mais `NIX-<n>` no título |
| critérios de aceite | seção `## Critérios de aceite` no corpo da issue; spec longa em `docs/specs/NIX-<n>.md`, linkada no corpo |

## Status

Labels de status (criar uma vez, com autorização do operador, via
`gh label create <nome> --repo {{TICKET_PROJECT}} --color <hex> --force`):

| Estado da esteira | Label | Cor |
|---|---|---|
| DISCOVERED | `status:backlog` | `ededed` |
| REFINING | `status:refining` | `fbca04` |
| REFINED | `status:ready` | `0e8a16` |
| CLAIMED, IN_DEVELOPMENT, correção após reprovação | `status:in-progress` | `1d76db` |
| DRAFT_PR_OPEN, QA_RUNNING, REVIEW_RUNNING | `status:in-review` | `5319e7` |
| PR_READY | `status:pr-ready` | `0052cc` |
| bloqueado / aguardando decisão | `status:blocked` | `d93f0b` |

Regras:

- Trocar status = remover a label anterior e adicionar a nova **no mesmo
  comando** (`gh issue edit <n> --remove-label A --add-label B`) e reler
  (`gh issue view <n> --json labels,assignees,state`).
- Issue sem label `status:*` é `DISCOVERED` e não é elegível para claim.
- `status:pr-ready` representa só a conclusão da esteira; não implica merge nem
  implantação. A esteira **não fecha issues**.

## Claim

O `gh` não oferece escrita condicional; a coordenação do workflow (§4) é a
guarda:

1. Releia `assignees` e labels imediatamente antes de gravar. Se mudaram, emita
   `CLAIM_CONFLICT` sem mutação.
2. `gh issue edit <n> --add-assignee <login> --remove-label status:ready --add-label status:in-progress`.
3. Releia por `gh issue view <n> --json assignees,labels` e confirme os dois
   campos antes de criar branch e worktree.

## Branch, PR e registro

- Branch `feature/NIX-<n>` a partir de `{{BASE_BRANCH}}`.
- Draft PR: `gh pr create --draft --base {{BASE_BRANCH}} --head feature/NIX-<n> --title "NIX-<n>: <resumo>" --body-file <arquivo>`;
  confirme base/head/SHA com `gh pr view --json baseRefName,headRefName,headRefOid`.
- Carimbos de QA/review são comentários do PR (`gh pr comment`); guarde a URL
  do comentário como id recuperável.
- Liberação: `gh pr ready <pr>`. Merge fica fora da esteira.

## Escrita e releitura

- Create/edit não provam nada; só leitura independente via `gh issue view` /
  `gh pr view --json ...`.
- Comentários seguem o §14 do workflow (até quinze linhas, sem tabela de
  gates). Releia o comentário publicado conferindo uma âncora de conteúdo.

## Evidência

O `gh` não envia arquivos para issues. As capturas ficam em
`.agent-runtime/NIX-<n>/evidencias/`, com nome por critério. Para torná-las
acessíveis, o QA as anexa arrastando no comentário pela tela da issue, no
navegador do operador, e confere por leitura independente que o comentário
contém a imagem. Sem sessão do GitHub no navegador, registra o bloqueio,
preserva as capturas, informa o caminho absoluto e não afirma que anexou.
