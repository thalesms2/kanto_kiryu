---
name: hsapporo-theme
description: Como criar, editar ou testar um tema do hokkaido_sapporo (sistema de temas do desktop Hyprland do usuário, comando hsapporo theme) — formato do colors.toml, onde cada arquivo fica, templates por app, geração a partir de imagem/wallpaper e como adicionar suporte a um app novo. Usar quando o usuário pedir um tema novo, ajustar cores do sistema ou tematizar um app.
---

# Criar um tema no hokkaido_sapporo

> Motor implementado e integrado em 13/11/2026 (`~/gh/hokkaido_sapporo/lib/theme/`). Os 13 apps estão habilitados e as configs do usuário já têm as linhas de include (fase 6). Tema inicial: `catppuccin`.

## Comandos

```sh
hsapporo theme list                       # temas (* = atual; "seu" = em ~/.config/hokkaido_sapporo/themes)
hsapporo theme current
hsapporo theme show [tema]                # paleta resolvida (chave<TAB>valor) — confira as chaves derivadas aqui
hsapporo theme apps                       # apps, destino e se estão habilitados
hsapporo theme render <app> [tema]        # um app na saída padrão (já com cabeçalho)
hsapporo theme set <tema> --dry-run       # todos os apps, só em ~/.cache/hokkaido_sapporo/next/files/
hsapporo theme set <tema> [--app X] [--force] [--no-apply]
hsapporo theme from-image <img> [--name N] [--mode dark|light|auto] [--type tonal-spot|vibrant|…] [--index 0-4] [--stdout] [--force] [--set]
```

Testar escrita sem tocar no sistema: `HOME=<pasta-temporária> HSAPPORO_NO_APPLY=1 hsapporo theme set <tema>`.
Apps habilitados: `[apps] enabled = ["ghostty", …]` em `~/.config/hokkaido_sapporo/hokkaido_sapporo.toml`.

## Onde fica

| O quê | Caminho |
|---|---|
| Temas do usuário | `~/.config/hokkaido_sapporo/themes/<nome>/` |
| Temas embutidos | `~/gh/hokkaido_sapporo/themes/<nome>/` |
| Templates (um por app) | `~/gh/hokkaido_sapporo/templates/<arquivo>.tpl` (sobrepor em `~/.config/hokkaido_sapporo/templates/` com o mesmo nome) |
| Tabela app → template → destino | `~/gh/hokkaido_sapporo/lib/theme/targets.tsv` |
| Paleta / renderizador | `lib/theme/palette.awk`, `lib/theme/render.awk` |
| Manifesto dos arquivos gerados | `~/.local/state/hokkaido_sapporo/theme/manifest.tsv` |
| Aplicadores ao vivo | `~/gh/hokkaido_sapporo/appliers/<app>.sh` |
| Tema atual | `theme = "<nome>"` em `~/.config/hokkaido_sapporo/hokkaido_sapporo.toml` |
| Staging da troca | `~/.cache/hokkaido_sapporo/next/` |

Estrutura de um tema:
```
<nome>/
├── colors.toml          obrigatório
├── backgrounds/         opcional — wallpapers do modo "shell" (só imagens com licença clara)
└── <template sem .tpl>  opcional — arquivo pronto que substitui o template (ex.: `btop.theme`, `ghostty.conf`)
```

Nome do tema: minúsculas, números e `-` (ex.: `tokyo-night`).

## `colors.toml`

```toml
mode = "dark"                 # "dark" | "light" — decide gsettings, ícones Qt, etc.

accent = "#7aa2f7"
selection = "#292e42"
muted = "#414868"

background = "#1a1b26"
dark_background = "#13141c"
darker_background = "#0e0e14"
lighter_background = "#24283b"

foreground = "#a9b1d6"
dark_foreground = "#565f89"
light_foreground = "#b4bee6"
bright_foreground = "#c0caf5"

red = "#f7768e"
yellow = "#e0af68"
orange = "#eb927b"
green = "#9ece6a"
cyan = "#449dab"
blue = "#7aa2f7"
magenta = "#ad8ee6"
brown = "#75493d"

bright_red = "#ff7a93"
bright_yellow = "#ff9e64"
bright_green = "#b9f27c"
bright_cyan = "#0db9d7"
bright_blue = "#7da6ff"
bright_magenta = "#bb9af7"

# opcional: no Neovim, carregar este colorscheme (se instalado no Themify) em vez do motor genérico
# nvim = "tokyonight-night"
```

- Cores sempre `#rrggbb`.
- Mínimo para funcionar: `background`, `foreground`, `accent` e as 8 cores (`red`…`magenta` + `cyan`, `blue`). O resto é derivado: `bright_*` (cor + 20% branco), `dark_background`/`darker_background` (fundo + 25%/50% preto), `brown` (laranja + 50% preto), `selection_*`, `cursor`, `muted`, `orange`, `color0..15`, nomes curtos (`bg`, `fg`…), `mode` (pela luminância do fundo se faltar).
- Também aceita temas antigos só com `color0..color15` ou nomes curtos.
- Chaves extras: `hyprland_active_border` / `hyprland_inactive_border` (gradiente `"rgba(...) rgba(...) 45deg"`), `nvim` (delegação no Neovim).
- Chave `theme_name` é acrescentada automaticamente (usada no `palette.lua`).
- Paleta ANSI dos terminais: 0=`background`, 1–6 = red/green/yellow/blue/magenta/cyan, 7=`foreground`, 8=`muted`, 9–14 = bright_*, 15=`bright_foreground`.

## Sintaxe dos templates (renderizador bash + awk)

| Token | Resultado |
|---|---|
| `{{ cor }}` | `#7aa2f7` |
| `{{ cor_strip }}` | `7aa2f7` |
| `{{ cor_rgb }}` | `122,162,247` |
| `{{ mix cor1 cor2 30% }}` (`mix_strip`, `mix_rgb`) | mistura de duas cores |
| `{{ hypr_gradient chave padrão }}` | valor Lua: `"cor"` ou `{ colors = {…}, angle = N }` |
| `{{ gradient_start chave padrão }}` | primeira cor do gradiente em `#rrggbb` |
| `{{ shell_gradient chave padrão }}` | `"#hex #hex 45deg"` |
| `{{ opt chave }}` | valor ou vazio (chaves opcionais) |

Token desconhecido fica como está e o `set` **falha** ("tokens não resolvidos") — nada é aplicado.

## App → arquivo gerado

| App | Arquivo gerado | Como a config usa |
|---|---|---|
| Hyprland | `~/.config/hypr/conf/theme.lua` | `require("conf.theme")` |
| Shell | `~/.config/quickshell/hokkaido_sapporo/theme.toml` (= `shell/theme.toml` no repo, fora do git) | relido ao vivo por `Commons/Theme.qml` |
| Ghostty | `~/.config/ghostty/themes/hokkaido_sapporo` | `theme = hokkaido_sapporo` |
| Kitty | `~/.config/kitty/current-theme.conf` | `include current-theme.conf` |
| Neovim | `~/.local/state/nvim/hokkaido_sapporo/palette.lua` | tema local `hokkaido_sapporo` no Themify (recarrega sozinho; delega carregando o arquivo `colors/<nvim>` do plugin do Themify — `:colorscheme` aninhado não funciona). Após mudar `nvim/` no projeto, copiar para `~/.config/nvim/` (com aprovação) |
| tmux | `~/.config/tmux/theme.conf` | `source-file` depois do tpm. Tema com barra oficial traz `<tema>/tmux.conf` (gerado por `hsapporo theme tmux-official`: rose-pine/tmux, catppuccin-tmux, extras do tokyonight/nightfox/onedarkpro/cyberdream/teide/nightfly/moonfly); senão, template genérico. Para um tema novo com barra oficial: adicionar em `EXTRAS` ou `PLUGINS` no `lib/theme/tmux_official.py` |
| btop | `~/.config/btop/themes/hokkaido_sapporo.theme` | `color_theme` |
| GTK 3/4 | `~/.config/gtk-{3,4}.0/colors.css` | `@import` + gsettings |
| Qt / Dolphin | `~/.config/qt6ct/colors/hokkaido_sapporo.conf` + bloco em `~/.config/kdeglobals` | qt6ct.conf |
| fcitx5 | `~/.local/share/fcitx5/themes/hokkaido_sapporo/theme.conf` | `classicui.conf` |
| walker | `~/.config/walker/themes/hokkaido_sapporo/style.css` | `config.toml` |
| Claude Code | `~/.claude/themes/hokkaido_sapporo.json` | o usuário escolhe em `/theme` (settings.json não é alterado) |
| Chrome (opcional, sudo) | `/etc/opt/chrome/policies/managed/hokkaido_sapporo.json` | policy |

O cabeçalho `gerado pelo hokkaido_sapporo — não editar · tema: <nome>` é colocado pelo motor (prefixo de comentário na coluna 4 do `targets.tsv`; `-` = sem comentário, ex.: JSON). Um destino é "nosso" se tiver o cabeçalho nas 3 primeiras linhas **ou** o hash bater com o manifesto; senão o `set` para tudo e avisa (só `--force` passa por cima — não usar sem o usuário pedir).

Apps atuais: hyprland, ghostty, kitty, nvim, tmux, btop, gtk3, gtk4, qt6ct, kdeglobals, fcitx5, walker, claude, shell.

**Arquivo pronto por tema**: se existir `themes/<tema>/<template sem .tpl>` (ex.: `tmux.conf`, `btop.theme`), ele substitui o template daquele app.

## from-nvim (`lib/theme/from_nvim.py`)

`hsapporo theme from-nvim` cria um tema de usuário por colorscheme do Neovim instalado pelo Themify (`nvim = "<colorscheme>"`, então no Neovim fica idêntico ao oficial, inclusive as integrações de plugins). Mapeamento: fundo = `Normal.bg` (ou NormalFloat/Pmenu), texto = `Normal.fg`, ANSI = `terminal_color_1..6` (fallback: Diagnostic*/String/Function/Keyword/DiagnosticHint), `bright_*` = `terminal_color_9..14`, accent = `Function.fg`, selection = `Visual.bg`, dark_foreground = `Comment.fg`, muted = `LineNr.fg`, orange = `Constant.fg`. `--list` mostra o plano e os pulados; rodar de novo atualiza só os gerados por ele.

## from-image (`lib/theme/from_image.py`)

matugen → esquema Material: `surface*` viram os fundos, `on_surface` o texto, `primary` o accent, `tertiary` o `icon_mark`. As cores ANSI partem de matizes fixos harmonizados (até 15° em direção à cor da imagem), com luz/saturação por modo. Grava em `~/.config/hokkaido_sapporo/themes/<nome>/colors.toml` (não sobrescreve sem `--force`); `--set` aplica em seguida.

## Fluxo para criar um tema

1. Criar `~/.config/hokkaido_sapporo/themes/<nome>/colors.toml` (copiar um embutido parecido como base).
   - A partir de uma imagem: `hsapporo theme from-image <img> --name <nome>` (matugen). No modo `engine` do wallpaper, usa o `preview` do wallpaper ativo.
2. Conferir contraste: texto (`foreground`) sobre `background` e `lighter_background`; `selection` legível; `accent` distinguível de `blue` se usados juntos.
3. `hsapporo theme set <nome> --dry-run` → inspecionar `~/.cache/hokkaido_sapporo/next/`.
4. `hsapporo theme set <nome>` → aplica ao vivo. Voltar: `hsapporo theme set <anterior>`.
5. Apps Qt (Dolphin) e btop só pegam o tema novo ao reabrir.

## Suporte a um app novo

1. `templates/<arquivo>.tpl` com os tokens acima (sem cabeçalho — o motor coloca).
2. Uma linha em `lib/theme/targets.tsv`: `app<TAB>template<TAB>destino<TAB>prefixo-de-comentário<TAB>descrição`. Destino dentro da pasta de config do próprio app, formato nativo dele.
3. Opcional: `appliers/<app>.sh` executável (recebe `HSAPPORO_THEME`, `HSAPPORO_MODE`, `HSAPPORO_DEST`); falha não desfaz a gravação.
4. Testar: `hsapporo theme render <app> <tema>` em 2–3 temas (claro e escuro) e validar com o próprio app.
5. A linha de include na config do app e habilitar em `hokkaido_sapporo.toml` — **só com aprovação do usuário**.
5. Atualizar esta skill (no repo `~/gh/kanto_kiryu`) e rodar `npm run install:skill`.
