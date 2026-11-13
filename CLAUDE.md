# CLAUDE.md

Repositório pessoal com todas as skills do Claude Code do usuário. É a **única fonte** das skills: elas são escritas aqui e copiadas para `~/.claude/skills/` (ou `$CLAUDE_CONFIG_DIR/skills`). Visão geral e lista de skills: `README.md`.

## Estrutura

- `skills/<nome>/SKILL.md` — uma pasta por skill, com arquivos de apoio opcionais ao lado.
- `scripts/skills.mjs` — instalador (install / uninstall / list / check). Node ≥ 22, sem dependências: não adicionar pacotes npm.
- `package.json` — só os scripts npm que chamam `skills.mjs`.

## Regras de uma skill

- Nome da pasta: `^[a-z0-9][a-z0-9-]{0,63}$`.
- Frontmatter `name` **igual** ao nome da pasta, mais `description` numa linha só (o parser do `skills.mjs` lê `chave: valor` por linha, sem YAML multilinha).
- A `description` diz o que a skill faz **e quando usar** (termos que o usuário diria). É ela que decide quando a skill é acionada.
- Conteúdo em pt-BR, direto, com comandos e caminhos exatos.

## Fluxo de trabalho

1. Criar ou editar só em `skills/<nome>/`. **Nunca** editar `~/.claude/skills/` direto, porque a próxima instalação sobrescreve.
2. `npm run check:skills` para validar.
3. `npm run install:skill` (ou `-- <nome>` para uma só). Isso escreve em `~/.claude`, então só rodar quando o usuário pedir ou aprovar.
4. Skill nova: adicionar uma linha na tabela "Skills" do `README.md`.

## Como o instalador funciona

- Copia para uma pasta temporária `.<nome>.tmp-<pid>`, apaga o destino antigo e renomeia. Reinstalar não duplica nada: cada skill continua sendo uma pasta.
- Grava `.kanto_kiryu.json` (origem + data) em cada pasta instalada. Pastas sem esse marcador são do usuário e **nunca** são sobrescritas nem removidas sem `--force`. Não usar `--force` sem pedir.
- `uninstall` só remove skills com marcador. `--dry-run` mostra o que faria sem mudar nada.
- Pastas em `~/.claude/skills/` que não estão no repo (ex.: `synced/`) são ignoradas.

## Comandos

```sh
npm run check:skills
npm run list:skills
npm run install:skill [-- nome ...] [-- --dry-run]
npm run uninstall:skill -- nome
```

O repo não é git hoje. Não fazer `git init` nem commit sem o usuário pedir.
