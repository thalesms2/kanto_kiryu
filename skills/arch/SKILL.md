---
name: arch
description: Contexto do desktop Arch Linux + Hyprland (config em Lua) do usuário e do projeto hokkaido_sapporo (shell Quickshell + temas, comando hsapporo) — onde fica cada config, que ferramenta faz o quê, atalhos ocupados, decisões tomadas e o registro de tudo que foi modificado no sistema com como reverter. Usar ao mexer no Hyprland, Quickshell, atalhos, autostart, temas, serviços do desktop, wallpaper engine, ou ao estender o hokkaido_sapporo.
---

# Desktop Arch + Hyprland do usuário

## Regras antes de qualquer coisa

1. **Nunca alterar uma config existente sem aprovação explícita** — arquivo a arquivo, com backup `.bak` e diff mostrado antes. Vale para `~/.config/*`, o repo do Neovim, `~/gh/hokkaido_kushiro`, arquivos de sistema.
2. **Nada é instalado sem aprovação.** Mudanças com sudo também, uma a uma.
3. "Colocar no planejamento" = só editar o plano (`~/gh/hokkaido_sapporo/PLANO.md`), não executar.
4. Toda modificação aplicada no sistema entra no **Registro de modificações** abaixo (no repo `~/gh/kanto_kiryu/skills/arch/SKILL.md`, depois `npm run install:skill`).

## Sistema

| Item | Valor |
|---|---|
| Distro | Arch Linux, kernel 7.x, `yay` para AUR |
| Compositor | **Hyprland 0.57** com config em **Lua**, sessão via **uwsm** (`graphical-session.target` ativo) |
| GPU / CPU | NVIDIA RTX 4060 Ti, 16 threads — desktop, sem bateria (só a do mouse Logitech) |
| Monitores | 4: `DP-1` 1920x1080@240 (principal, 0x0), `DP-2` 1080p@144 vertical, `HDMI-A-1` 2560x1080@75, `HDMI-A-2`; usa **KVM** (monitores somem/voltam) |
| Rede | **NetworkManager** (desde 13/11/2026), cabo `enp5s0` DHCP ("Conexão cabeada 1"), DNS pelo `systemd-resolved`; `tailscale0` não gerenciado pelo NM |
| Bluetooth | sem adaptador |
| Brilho (DDC/CI) | `ddcutil` + `i2c-dev`: HDMI-A-1 = `/dev/i2c-2` (LG), DP-1 = `/dev/i2c-3` (AOC 27G2G8), HDMI-A-2 = `/dev/i2c-4` (AOC 24B1W1G5) funcionam; **DP-2 (AOC 2460G4, 2018) não responde a DDC**. Usar `ddcutil --bus N` (mais rápido que detectar) |
| Shell | zsh; terminal **Ghostty** (JetBrainsMono Nerd Font, tamanho 11); tmux; Neovim |
| Idioma | pt-BR; entrada fcitx5 |

## Hyprland (Lua)

- Entrada: `~/.config/hypr/hyprland.lua`, que faz `require("conf.<x>")` de `~/.config/hypr/conf/`: `monitor`, `autostart`, `cursor`, `environments`, `input`, `general`, `decoration`, `animations`, `layouts`, `gestures`, `misc`, `windowrules`, `plugins`, `binds`.
- API: `hl.bind`, `hl.dsp.*` (`exec_cmd`, `send_key_state`, `send_shortcut`, `window.*`, `focus`, `layout`), `hl.on("hyprland.start", fn)`, `hl.exec_cmd`, `hl.timer(fn, {timeout, type})`, `hl.get_active_window()` (`.class`, `.tags`), `hl.window_rule`, `hl.layer_rule`, `hl.monitor`.
- Testar código Lua: `hyprctl eval '<lua>'` — **não devolve valores**; para inspecionar, escrever num arquivo (`io.open`) e ler.
- Plugin **split-monitor-workspaces** (workspaces por monitor; `smw.cycle_workspaces`), carregado por `hyprpm reload -n`.
- Novos arquivos do projeto entram como `conf/<nome>.lua` + `require` no `hyprland.lua`, no mesmo estilo dos atuais.

### Autostart atual (`conf/autostart.lua`)
> Desde a fase 6: shell, histórico do clipboard e wallpaper sobem por systemd (`hokkaido_sapporo-shell`, `hokkaido_sapporo-clipboard`, `wallpaperengine-daemon`); swaync, polkit-kde e hyprpaper saíram. Lock de emergência: TTY → `hyprctl --instance 0 eval 'hl.config({ misc = { allow_session_lock_restore = true } })'` + `systemctl --user restart hokkaido_sapporo-shell`.
elephant + walker (serviço), hyprpaper, swaync, `polkit-kde-authentication-agent-1` (provisório), `uwsm-app -- pypr`, `powerprofilesctl set performance`, `hyprpm reload -n`, `~/.local/bin/wallpaperengine-daemon`.

### Atalhos ocupados (`conf/binds.lua`)
| Tecla | Ação |
|---|---|
| `SUPER+Q/T/F/P/I` | fechar / flutuar / fullscreen / pseudo / togglesplit |
| `SUPER+H/J/K/L` | foco |
| `SUPER+CTRL+H/L` | mover janela para monitor (**do usuário**, não trocar) |
| `SUPER+SHIFT+setas` | redimensionar |
| `SUPER+RETURN` | ghostty |
| `SUPER+SPACE` | walker |
| `SUPER+E` | `ghostty -e spf` (superfile); nautilus como alternativa comentada |
| `SUPER+ESCAPE` | hyprlock (não instalado → plano: lock do shell) |
| `SUPER+V` | **livre** até a fase 4 (vira colar universal) |
| `SUPER+A` | pypr toggle volume |
| `SUPER+TAB` | pypr fetch_client_menu |
| `SUPER+SHIFT+Z` | pypr zoom |
| `Print`, `SUPER+Print` | screenshot (grim + slurp + satty) |
| `SUPER+scroll` | ciclar workspaces |
| teclas XF86 | volume (wpctl), brilho (brightnessctl), mute |

Reservados pelo plano: `SUPER+C/X`, `SUPER+CTRL+V` (clipboard), `SUPER+CTRL+R` / `+ALT+R` / `+SHIFT+R` (lembretes), `SUPER+CTRL+,` e `SUPER+SHIFT+ALT+,` (notificações), `SUPER+CTRL+ALT+T/W/B` (avisos), `SUPER+CTRL+Print` (OCR), `ALT+SPACE` (ditado), `SUPER+CTRL+O` (toggles), `SUPER+CTRL+I` (ficar acordado), `SUPER+CTRL+ALT+,` (silenciar), `SUPER+SHIFT+SPACE` (barra), `SUPER+SHIFT+Backspace` (gaps). Livre: `SUPER+CTRL+A` etc. — sempre conferir `binds.lua` antes.

## Ferramentas e quem faz o quê

| Função | Ferramenta |
|---|---|
| Barra, painéis, notificações, lock, polkit, OSD, clipboard, toggles, lembretes | **shell hokkaido_sapporo** (Quickshell 0.3.2) — em construção |
| Launcher de apps | **walker** (+ elephant) — fica de vez |
| Scratchpads / zoom | **pyprland** (AUR) — scratchpad `volume` = `pavucontrol` |
| Wallpaper | modo `engine`: `linux-wallpaperengine` via **`wallpaperengine-daemon`** (`~/gh/hokkaido_kushiro`, Rust; hoje com o ID fixo no código, 57 itens no workshop em `~/.local/share/Steam/steamapps/workshop/content/431960/`); modo `shell`: plugin do shell |
| Temas do Neovim | **Themify** (`lmantw/themify.nvim`) no repo `thalesms2/nvim.dotfiles` (`~/.config/nvim`, `lua/sato/plugins/theminify.lua`); `clipboard=unnamedplus`, yanky |
| tmux | plugin catppuccin (plano: sai, segue o tema) |
| Arquivos | Dolphin (GUI), superfile `spf` (TUI) |
| Monitores | `conf/monitor.lua` + `hyprmoncfg` (kanshi descartado) |
| Energia | `powerprofilesctl` |
| Áudio | PipeWire / `wpctl` |
| VPN | tailscale (serviço de sistema) |
| Ditado (planejado) | Voxtype, `large-v3-turbo` na GPU |

pyprland 3.4.6: config no caminho legado `~/.config/hypr/pyprland.toml` (o padrão novo é `~/.config/pypr/config.toml`; `pypr validate` confere). Polkit provisório: `polkit-kde-authentication-agent-1` no autostart.

## Projeto hokkaido_sapporo

- Repo: `~/gh/hokkaido_sapporo` — `CLAUDE.md` (regras + decisões), `PLANO.md` (local, fora do git; fases 0, L, 1–7).
- CLI `hsapporo <grupo> <ação>` (`bin/hsapporo`, bash dispatcher; partes em Python/bash em `lib/`).
- **Fonte de verdade = sistema instalado (sem links)**: configs em `~/.config` (`quickshell/hokkaido_sapporo/`, `hypr/conf/{clipboard,shell}.lua`, `systemd/user/*.service`), código em `~/.local/share/hokkaido_sapporo/`. Editar lá; `~/gh/hokkaido_sapporo/tools/collect.sh` leva para o repo; `tools/install.sh` copia repo → sistema (Arch zerado).
- Shell: `~/.config/quickshell/hokkaido_sapporo` (`qs -c hokkaido_sapporo`), serviço `hokkaido_sapporo-shell.service` (usuário, habilitado; `hsapporo shell start|stop|log`). IPC: `hsapporo shell <alvo> <método>` (socket próprio; `hsapporo shell shell targets` lista tudo) ou `qs -c hokkaido_sapporo ipc call` — **não usar `show` como método** (conflita com `qs show`).
- Config/estado: `~/.config/hokkaido_sapporo/hokkaido_sapporo.toml`, `~/.local/state/hokkaido_sapporo/`, `~/.cache/hokkaido_sapporo/`.
- Arquivos gerados têm o cabeçalho `gerado pelo hokkaido_sapporo — não editar`; arquivo sem o cabeçalho nunca é sobrescrito.
- Nenhuma referência ao nome do projeto de origem (chamar de "upstream"), exceto na licença.
- Barra (plugin `bar`): uma por monitor; widgets em `shell/plugins/bar/widgets/`, painéis em `panels/` (`BarPopup`), serviços em `shell/services/` (Audio, Network, Brightness, Power, KeyboardLayout). `[bar] monitors`/`hide` no `shell.toml`. `hsapporo shell bar toggle audio|network|clock|power|monitors`.
- Shell (fase 4): notificações, OSD, polkit, lock (`hsapporo shell lock preview` para ver sem bloquear; PAM em `~/gh/hokkaido_sapporo/pam/`), clipboard, gravação (`hsapporo shell recorder toggle`), wallpaper (`hsapporo wallpaper …`, seletor `hsapporo wallpaper pick`). Enquanto o swaync e o polkit-kde rodam, os plugins de notificação e polkit ficam esperando (assumem sozinhos quando eles saem).
- Fase 5: `hsapporo toggle` (flags em `~/.local/state/hokkaido_sapporo/toggles/`; nightlight = unit transitória `hsapporo-nightlight`), `hsapporo reminder` (timers transitórios `hsapporo-reminder-<id>` — `systemctl --user list-timers 'hsapporo-*'`), `hsapporo notice`, `hsapporo notifications menu` (walker, SUPER+CTRL+N), `hsapporo capture text`, `hsapporo dictation` (toggle `dictation` liga/desliga o `voxtype.service` para liberar VRAM; indicador só o OSD do voxtype). Idle pelo plugin `idle` (`[idle]` no shell.toml, lock desligado por padrão). Atalhos prontos em `~/gh/hokkaido_sapporo/hypr/shell.lua` (ainda não ligados).
- Seletor de atalhos: `SUPER+?` → `hsapporo keybinds menu` (walker). Descrição de um atalho = `{ description = "…" }` no `hl.bind` ou comentário `-- …` no fim da linha; precisa de `require("conf.keybinds")` antes de `conf.binds`.
- Seletor visual de temas: projeto separado `~/gh/hokkaido_otaru` (plugin `theme-selector`, instalado por `./install.sh`, cópias reais); abre pelo launcher, sem atalho.
- Temas: ver a skill `hsapporo-theme`.

### Como estender
- **Subcomando**: adicionar caso no `bin/hsapporo` chamando um script em `lib/<grupo>/`; `--dry-run` em tudo que escreve.
- **Plugin do shell**: pasta `shell/plugins/<id>/` com `manifest.json` (`name`, `description`, `entry`, `enabled`) + QML; IPC com `ShellIpc { target: "<id>" }` (de `qs.Commons`); cores em `Theme.*`, medidas em `Style.*`, componentes de `qs.Ui`; ligar/desligar em `[plugins] enabled/disabled` no `~/.config/hokkaido_sapporo/shell.toml` (vale na hora). Exemplo: `plugins/gallery`.
- **Toggle**: flag em `~/.local/state/hokkaido_sapporo/toggles/<nome>-off`, `hsapporo toggle <nome>`, indicador na barra, entrada no menu de toggles.
- **Integração com o Hyprland**: arquivo novo `conf/<nome>.lua` + `require` (com aprovação).
- Depois: atualizar `CLAUDE.md` do projeto e o registro abaixo.

## Registro de modificações no sistema

Formato: data · arquivo/pacote/serviço · o que mudou · como reverter.

| Data | Alvo | Mudança | Reverter |
|---|---|---|---|
| 2026-11-13 | `~/.config/hypr/conf/autostart.lua` | fase L: removidos kanshi, 2× `wl-paste --watch cliphist store`, `systemctl start tailscaled`; adicionados polkit-kde-agent (provisório) e `uwsm-app -- pypr` | `cp autostart.lua.bak-hsapporo-20261113 autostart.lua` |
| 2026-11-13 | `~/.config/hypr/conf/binds.lua` | fase L: pypr → `pypr-client` do pacote; removido `SUPER+V` (cliphist/rofi); `SUPER+E` → `ghostty -e spf` (nautilus comentado); removidos `SUPER+SHIFT+B/W/N` (scripts inexistentes) | `cp binds.lua.bak-hsapporo-20261113 binds.lua` |
| 2026-11-13 | `~/.config/hypr/pyprland.toml` (novo) | scratchpads `volume` (pavucontrol) e `term`, `magnify`, `fetch_client_menu` (walker) | apagar o arquivo |
| 2026-11-13 | pacotes | instalados `pyprland` (AUR), `qt6ct`, `pavucontrol`, `nautilus`, `satty` | `yay -Rns <pacote>` |
| 2026-11-13 | rede (sudo) | `networkmanager` instalado; `NetworkManager.service` habilitado; `systemd-networkd` e todos os sockets dele (`.socket`, `-varlink`, `-varlink-metrics`, `-resolve-hook`, `-wait-online`) desabilitados — os sockets varlink/resolve-hook reativavam o serviço; `20-wired.network` renomeado para `20-wired.network.disabled` | tirar o `.disabled` e `sudo systemctl disable --now NetworkManager && sudo systemctl enable --now systemd-networkd.socket systemd-networkd-varlink.socket systemd-networkd-resolve-hook.socket systemd-networkd systemd-networkd-wait-online` |
| 2026-11-13 | `/etc/NetworkManager/conf.d/tailscale.conf` (novo, sudo) | `unmanaged-devices=interface-name:tailscale0` | `sudo rm` o arquivo |
| 2026-11-13 | `ddcutil` + `/etc/modules-load.d/i2c-dev.conf` (novo, sudo) | brilho por DDC; módulo `i2c-dev` no boot | `sudo rm /etc/modules-load.d/i2c-dev.conf; yay -Rns ddcutil` |
| 2026-11-13 | `~/gh/hokkaido_sapporo` (git local) | `user.name=Thales`, `user.email` local; `core.hooksPath=tools/hooks` | `git config --unset …` |
| 2026-11-13 | pacote | `matugen` instalado (tema a partir de imagem) | `yay -Rns matugen-bin` |
| 2026-11-13 | `~/.config/hokkaido_sapporo/hokkaido_sapporo.toml` (novo) | fase 6: tema `catppuccin`, 13 apps habilitados | apagar a pasta `~/.config/hokkaido_sapporo` |
| 2026-11-13 | arquivos gerados (novos) | `hypr/conf/theme.lua`, `ghostty/themes/hokkaido_sapporo`, `kitty/current-theme.conf`, `tmux/theme.conf`, `btop/themes/…`, `gtk-{3,4}.0/colors.css`, `qt6ct/colors/…`, `~/.config/kdeglobals`, `~/.local/share/fcitx5/themes/hokkaido_sapporo/`, `walker/themes/hokkaido_sapporo/`, `~/.claude/themes/hokkaido_sapporo.json`, `~/.local/state/nvim/hokkaido_sapporo/palette.lua`; manifesto em `~/.local/state/hokkaido_sapporo/theme/` | apagar os arquivos (lista em `manifest.tsv`) |
| 2026-11-13 | `~/.config/hypr/hyprland.lua` | fase 6: `require("conf.theme")` depois de `conf.decoration` | `cp hyprland.lua.bak-hsapporo-20261113 hyprland.lua` |
| 2026-11-13 | `~/.config/ghostty/config` | fase 6: `theme = hokkaido_sapporo` no fim | `cp config.bak-hsapporo-20261113 config` |
| 2026-11-13 | `~/.config/tmux/tmux.conf` | fase 6: `source-file ~/.config/tmux/theme.conf` **depois** do `run tpm` (plugin catppuccin-tmux continua; no tema catppuccin o theme.conf roda ele em macchiato) | `cp tmux.conf.bak-hsapporo-20261113 tmux.conf` |
| 2026-11-13 | configs novas (fase 6) | `kitty/kitty.conf` (include), `btop/btop.conf` (`color_theme`), `gtk-{3,4}.0/gtk.css` (`@import 'colors.css'`), `qt6ct/qt6ct.conf` (paleta + Fusion), `fcitx5/conf/classicui.conf` (Theme), `walker/config.toml` (`theme`) | apagar o arquivo |
| 2026-11-13 | repo nvim `~/.config/nvim` (sem commit) | fase 6: `colors/hokkaido_sapporo.lua` e `lua/hokkaido_sapporo/` copiados do projeto; entrada `"hokkaido_sapporo"` no `lua/sato/plugins/theminify.lua` (fundo transparente no `after`) | `git -C ~/.config/nvim checkout lua/sato/plugins/theminify.lua && rm -r ~/.config/nvim/colors ~/.config/nvim/lua/hokkaido_sapporo` (backup: `~/.local/state/hokkaido_sapporo/backups/`) |
| 2026-11-13 | links (fase 2, `tools/install.sh`) | `~/.local/bin/hsapporo`, `~/.local/share/hokkaido_sapporo`, `~/.config/quickshell/hokkaido_sapporo` → repo; `~/.config/systemd/user/hokkaido_sapporo-shell.service` (não habilitado) | `~/gh/hokkaido_sapporo/tools/install.sh --uninstall` |
| 2026-11-13 | `~/.config/qt6ct/qt6ct.conf` (nosso) | `icon_theme=breeze-dark` (ícones nos apps Qt e no shell) | tirar a linha |
| 2026-11-13 | `~/.config/hokkaido_sapporo/wallpaper.toml` (novo) | modo do wallpaper (`engine`); lido por `hsapporo wallpaper` e pelo daemon novo | apagar |
| 2026-11-13 | link `~/.config/systemd/user/hokkaido_sapporo-clipboard.service` | watcher do histórico do clipboard (não habilitado) | `tools/install.sh --uninstall` |
| 2026-11-13 | `~/gh/hokkaido_kushiro` + `~/.local/bin/wallpaperengine-daemon` | daemon 0.2.0: config `~/.config/hokkaido_sapporo/wallpaper.toml` (recarrega sozinho), `list/set/current`, `mode = "shell"` para tudo; crates serde/serde_json/toml (sem commit) | `cp ~/.local/bin/wallpaperengine-daemon.bak-hsapporo-20261113 ~/.local/bin/wallpaperengine-daemon` e reiniciar; código: `git -C ~/gh/hokkaido_kushiro` (ainda sem commits — guardar o diff) |
| 2026-11-13 | pacotes | `tesseract`, `tesseract-data-por`, `tesseract-data-eng`, `hyprpicker`, `voxtype-cuda` (instalados pelo usuário) | `yay -Rns <pacote>` |
| 2026-11-13 | `~/.config/voxtype/config.toml` (novo) | cópia do `/etc/voxtype/config.toml` com `large-v3-turbo` e `language = "auto"`; modelo baixado pelo `voxtype setup` | apagar o arquivo (e o modelo em `~/.local/share/voxtype/models/`) |
| 2026-11-13 | `~/.config/hypr/hyprland.lua` | fase 6: `require("conf.clipboard")` e `require("conf.shell")` depois de `conf.binds` | `cp hyprland.lua.bak-hsapporo-fase6 hyprland.lua` |
| 2026-11-13 | links `~/.config/hypr/conf/clipboard.lua`, `conf/shell.lua` | atalhos do clipboard e do shell (repo `hypr/`) | `tools/install.sh --uninstall` (tirar os requires antes!) |
| 2026-11-13 | `~/.config/hypr/conf/binds.lua` | fase 6: SUPER+ESCAPE (hyprlock) comentado | `cp binds.lua.bak-hsapporo-fase6 binds.lua` |
| 2026-11-13 | `~/.config/hypr/conf/autostart.lua` | fase 6: hyprpaper, swaync, polkit-kde-agent comentados | `cp autostart.lua.bak-hsapporo-fase6 autostart.lua` |
| 2026-11-13 | serviços do usuário | `hokkaido_sapporo-shell` e `hokkaido_sapporo-clipboard` habilitados (graphical-session.target) | `systemctl --user disable --now hokkaido_sapporo-shell hokkaido_sapporo-clipboard` |
| 2026-11-13 | `wallpaperengine-daemon.service` (link) + `conf/autostart.lua` | daemon do wallpaper virou serviço do usuário (reinicia sozinho, logs em `journalctl --user -u wallpaperengine-daemon`); `exec` no autostart comentado | `systemctl --user disable --now wallpaperengine-daemon` e `cp autostart.lua.bak-hsapporo-fase6-wp autostart.lua` |
| 2026-11-13 | instalação | links trocados por **cópias reais** (pedido do usuário): `~/.local/share/hokkaido_sapporo/` (código), `~/.local/bin/hsapporo` (script de 2 linhas), `~/.config/quickshell/hokkaido_sapporo/`, `~/.config/hypr/conf/{clipboard,shell}.lua`, `~/.config/systemd/user/*.service`; serviços `reenable`; ícones do fcitx5 copiados. Registro em `~/.local/state/hokkaido_sapporo/install.list` | `tools/install.sh --uninstall` (tirar os requires do hyprland.lua e desabilitar os serviços antes) |
| 2026-11-13 | `~/.config/hypr/hyprland.lua` + `conf/keybinds.lua` (novo) | `require("conf.keybinds")` antes de `conf.binds`: registro de atalhos para o seletor `SUPER+?` (`hsapporo keybinds menu`) | `cp hyprland.lua.bak-hsapporo-keybinds hyprland.lua` e apagar `conf/keybinds.lua` |
| 2026-11-13 | plugin `theme-selector` (projeto `~/gh/hokkaido_otaru`) | seletor visual de temas: `~/.config/quickshell/hokkaido_sapporo/plugins/theme-selector/` + `~/.local/share/applications/hokkaido-otaru.desktop` ("Seletor de temas" no launcher; `hsapporo shell theme-selector open`); sem atalho | `~/gh/hokkaido_otaru/install.sh --uninstall` |
| 2026-11-13 | `~/gh/hokkaido_kushiro` + `~/.local/bin/wallpaperengine-daemon` | opções do linux-wallpaperengine em `[options]` no wallpaper.toml (fps, volume, mudo, automute, áudio, partículas, mouse, parallax, scaling, clamp, pausa em tela cheia, hwdec); `list --json` traz `features` (lê o scene.json dentro do scene.pkg); `current` mostra os args | `cp ~/.local/bin/wallpaperengine-daemon.bak-hsapporo-20261113-opts ~/.local/bin/wallpaperengine-daemon`, `cp src/main.rs.bak-hsapporo-20261113-opts src/main.rs`, reiniciar o serviço |
| 2026-11-13 | seletor de wallpaper (`plugins/wallpaper-picker/Main.qml`, `services/Wallpaper.qml`, `lib/wallpaper/wallpaper.py`) | painel "Opções" e ícones de recursos nos cards; `hsapporo wallpaper options` / `option <chave> <valor\|reset>`; plugins do shell **não** recarregam sozinhos — `hsapporo shell restart` | `.bak-hsapporo-20261113-opts` ao lado de cada arquivo |
| 2026-11-13 | daemon + seletor de wallpaper | propriedades por wallpaper: `[properties."<id>"]` no wallpaper.toml → `--set-property` (só nas instâncias daquele wallpaper); `hsapporo wallpaper properties <id> [--json\|reset]` / `property <id> <chave> <valor\|reset>`; botão direito no card abre o painel (condições do WE avaliadas); IPC `hsapporo shell wallpaper properties <id>`; `dump()` do wallpaper.py não escreve mais cabeçalho vazio de tabela-de-tabelas | mesmos `.bak-hsapporo-20261113-opts` da entrada anterior (feitos antes das duas mudanças) |
| 2026-11-13 | cursor: `~/.config/hypr/conf/environments.lua`, gsettings, `~/.icons/default/index.theme` (novo) | `XCURSOR_THEME`/`HYPRCURSOR_THEME=Bibata-Modern-Ice` + `HYPRCURSOR_SIZE=24`; `org.gnome.desktop.interface cursor-theme` `'default'` → `'Bibata-Modern-Ice'`; `Inherits=Bibata-Modern-Ice`. Motivo: só o `hyprctl setcursor` definia o tema, então apps com cursor no cliente (Ghostty/GTK4, linux-wallpaperengine) caíam no Adwaita; o Chrome usa `cursor-shape-v1` e já mostrava o Bibata | `cp environments.lua.bak-cursor-20261113 environments.lua`; `gsettings set org.gnome.desktop.interface cursor-theme 'default'`; `rm -r ~/.icons` |
| 2026-11-13 | `~/gh/rust_daemon` → `~/gh/hokkaido_kushiro` | projeto do daemon renomeado (pasta só; crate/binário/serviço seguem `wallpaperengine-daemon`); referências atualizadas em `hokkaido_sapporo/CLAUDE.md`, este skill, README, nota do Obsidian e comentário do `.service` (backup `~/.config/systemd/user/wallpaperengine-daemon.service.bak-kushiro-20261113`) | `mv ~/gh/hokkaido_kushiro ~/gh/rust_daemon` e `sed -i "s#gh/hokkaido_kushiro#gh/rust_daemon#g"` nos mesmos arquivos |
| 2026-11-13 | `~/.config/ghostty/config` | fonte `FiraCode Nerd Font` 12 → `JetBrainsMono Nerd Font` 11 | `cp config.bak-font-20261113 config` |
