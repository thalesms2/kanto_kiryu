---
name: doc-session
description: Documenta todo o conhecimento da sessão atual em notas Markdown do Obsidian em ~/gh/Obsidian/docs/, uma nota por tópico/problema, com frontmatter (id, aliases, tags). Usar quando o usuário pedir /doc-session, "documenta a sessão", "salva isso no Obsidian", "gera as notas do que fizemos".
---

# doc-session — sessão → notas do Obsidian

Transforma o que foi aprendido/feito na sessão atual em notas `.md` em `~/gh/Obsidian/docs/`.

## 1. Levantar o conhecimento da sessão

Reler a conversa inteira e extrair só o que vale a pena guardar:

- **Problemas resolvidos**: sintoma/erro exato, causa raiz, solução, como verificar.
- **Procedimentos**: passos de build, instalação, configuração, deploy — comandos exatos que funcionaram.
- **Decisões**: o que foi escolhido, alternativas descartadas e por quê.
- **Referências**: caminhos de arquivos, configs, pacotes, versões, URLs, comandos úteis.
- **Pegadinhas**: o que deu errado no caminho e não deve ser repetido.
- **Perguntas e respostas**: toda pergunta que o usuário fez na sessão (e as que o agente fez ao usuário, com a resposta dada), junto da resposta final que valeu — dúvidas conceituais, "como faço X", "por que Y". Reescrever a pergunta de forma autocontida e a resposta de forma direta, com o comando/código quando houver. Se a resposta mudou ao longo da sessão, registrar só a versão correta.
- **Conhecimento adquirido**: conceitos, explicações e fatos aprendidos durante a sessão, mesmo os que não viraram ação (como algo funciona por dentro, diferença entre ferramentas, comportamento observado).

Descartar: tentativas que não levaram a nada (a não ser como pegadinha), conversa, detalhes que só importavam no momento. Nunca inventar — se algo não foi verificado na sessão, marcar como `> [!warning] não verificado`.
Nunca gravar segredos (tokens, senhas, chaves, e-mails privados) — substituir por `<TOKEN>` etc.

## 2. Agrupar em notas

- **Uma nota por tópico ou problema** (ex.: build de um projeto, um erro específico, configuração de uma ferramenta). Sessão com vários assuntos → várias notas.
- Assunto pequeno demais para nota própria entra como seção de uma nota relacionada.
- Antes de criar, procurar nota existente sobre o mesmo assunto:
  ```bash
  ls ~/gh/Obsidian/docs/
  grep -ril "<termo>" ~/gh/Obsidian/docs/ --include=*.md
  ```
  Se existir, **acrescentar** uma seção nova (sem apagar nem reescrever o conteúdo do usuário) e unir as tags no frontmatter. Mostrar ao usuário o que será acrescentado.

## 3. Formato da nota

Nome do arquivo = `id` + `.md`, em kebab-case, minúsculo, sem acentos: `~/gh/Obsidian/docs/<id>.md`.

```markdown
---
id: vox-pro-build
aliases: [vox-pro]
tags: [rust, arch, build, pipewire, qt]
---

# Vox Pro: build no Arch

<resumo de 1–3 linhas: o que é e quando consultar esta nota>

## Contexto
<sistema, versões, projeto, caminhos relevantes>

## Problema
<sintoma e erro exato em bloco de código>

## Causa
<causa raiz>

## Solução
<passos numerados com comandos exatos em blocos ```bash```>

## Verificação
<como confirmar que funcionou>

## Pegadinhas
- <o que não fazer / o que confundiu>

## Conhecimento
- <conceito/fato aprendido e por que importa>

## Perguntas e respostas

### <pergunta autocontida?>
<resposta direta, com comando/código se houver>

## Relacionado
- [[outra-nota]]
```

Regras:
- `id`: kebab-case, igual ao nome do arquivo.
- `aliases`: lista inline com nomes curtos pelos quais a nota seria buscada (pode ser `[]`).
- `tags`: lista inline, minúsculas, sem `#`; primeiro a categoria/tecnologia principal, depois sistema, tipo (`build`, `bug`, `config`, `howto`, `decisao`), libs.
- Título `#`: `<Assunto>: <aspecto>` — curto, como no exemplo.
- Seções são um guia: usar só as que fazem sentido (nota de procedimento não precisa de "Problema"/"Causa").
- Cada pergunta/resposta vai na nota do tópico a que pertence, como `###` em "Perguntas e respostas". Perguntas soltas que não cabem em nenhum tópico vão para uma nota própria do assunto (ex.: `git-perguntas.md`, tag `faq`), nunca descartadas.
- Uma nota pode ser só de conhecimento/Q&A (sem Problema/Solução) quando a sessão foi de estudo ou dúvidas.
- Escrever em pt-BR; comandos, erros e nomes de código como estão, em blocos de código com linguagem.
- Ligar notas da mesma sessão entre si com `[[id]]` em "Relacionado".

## 4. Escrever e reportar

1. Criar as notas novas com Write; editar as existentes com Edit (só acréscimos).
2. Não fazer commit no repo do Obsidian a menos que o usuário peça.
3. Antes de terminar, conferir que toda pergunta feita na sessão aparece em alguma nota.
4. No fim, listar ao usuário cada nota criada/atualizada (caminho completo + 1 linha do conteúdo + nº de perguntas registradas).
