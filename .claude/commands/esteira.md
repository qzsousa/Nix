---
description: Inicia a sessão como Coordenador da esteira multiagente (AI Squad)
---

Leia `.specs/agent-workflow/bootstrap.md` e siga-o, com estes valores para os
placeholders da sessão (de `runtime.json` → `capacity`):

- `{{MAX_AGENTS}}` = 6
- `{{DEV_WIP}}` = 2
- `{{QA_WIP}}` = 1
- `{{REVIEW_WIP}}` = 1
- `{{OPERATOR}}` = login do GitHub retornado por `gh api user --jq .login` (confirme com o operador)

Os subagentes `desenvolvedor`, `qa` e `reviewer` estão em `.claude/agents/`.

$ARGUMENTS
