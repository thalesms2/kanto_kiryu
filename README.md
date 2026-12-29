# kanto_kiryu

Coleção pessoal de skills de IA para o Claude Code.

Cada skill é uma pasta em `skills/<nome>/` com um `SKILL.md` (frontmatter `name` igual ao nome da pasta + `description`) e, se precisar, arquivos de apoio.

## Comandos

```sh
npm run install:skill                # copia todas as skills para ~/.claude/skills/
npm run install:skill -- arch        # só uma (ou várias)
npm run install:skill -- --dry-run   # mostra o que faria, sem copiar
npm run uninstall:skill -- arch      # remove
npm run list:skills                  # estado de cada skill
npm run check:skills                 # valida os SKILL.md
```

### Escolher quais skills instalar

Para instalar só algumas skills, passe o nome de cada uma (o nome da pasta em `skills/`) depois de `--`. Não existe flag para isso: o nome vai solto.

```sh
npm run install:skill -- arch                    # só a arch
npm run install:skill -- arch hsapporo-theme     # várias, separadas por espaço
npm run install:skill -- arch --dry-run          # só a arch, mostrando o que faria
npm run uninstall:skill -- arch hsapporo-theme   # remover funciona igual
```

- O `--` é obrigatório porque o npm só repassa ao script o que vem depois dele.
- Argumento que começa com `--` é flag (`--dry-run`, `--force`). Qualquer outro é lido como nome de skill.
- Sem nenhum nome, o comando vale para todas as skills.
- Se algum nome não existir em `skills/`, o script dá erro e não instala nenhuma.

- Sem dependências (só Node ≥ 22).
- O destino respeita `CLAUDE_CONFIG_DIR` (padrão `~/.claude`).
- Cada pasta instalada recebe `.kanto_kiryu.json`. Uma pasta em `~/.claude/skills/` **sem** esse arquivo foi criada por você e nunca é sobrescrita nem removida, a menos que use `--force`.
- Fluxo: editar aqui → `npm run install:skill`. Não editar direto em `~/.claude/skills/` (é sobrescrito na próxima instalação).

## Skills

| Skill | Para quê |
|---|---|
| `arch` | Contexto do sistema Arch + Hyprland do usuário e mapa de tudo que o projeto hokkaido_sapporo modificou; usar para estender o projeto ou mexer no desktop |
| `doc-session` | Documenta o conhecimento da sessão atual em notas do Obsidian (`~/gh/Obsidian/docs/`) |
| `hsapporo-theme` | Como criar um tema novo no hokkaido_sapporo (onde fica cada arquivo, formato do `colors.toml`, templates) |
