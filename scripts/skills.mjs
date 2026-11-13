#!/usr/bin/env node
// Gerencia as skills deste repositório em ~/.claude/skills.
//
//   npm run install:skill                  instala/atualiza todas
//   npm run install:skill -- arch          só as indicadas
//   npm run install:skill -- --dry-run     mostra o que faria
//   npm run install:skill -- --force       substitui pasta que não foi instalada por aqui
//   npm run uninstall:skill [-- nomes]     remove (só as instaladas por aqui)
//   npm run list:skills                    estado de cada skill
//   npm run check:skills                   valida os SKILL.md
//
// Cada pasta instalada recebe o arquivo MARKER; sem ele, a pasta de destino é
// considerada sua (criada à mão) e nunca é sobrescrita nem apagada sem --force.

import { cp, mkdir, readdir, readFile, rename, rm, stat, writeFile } from "node:fs/promises";
import { homedir } from "node:os";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const SOURCE = join(ROOT, "skills");
const CLAUDE_DIR = process.env.CLAUDE_CONFIG_DIR || join(homedir(), ".claude");
const TARGET = join(CLAUDE_DIR, "skills");
const MARKER = ".kanto_kiryu.json";
const NAME_RE = /^[a-z0-9][a-z0-9-]{0,63}$/;

const [command = "list", ...rest] = process.argv.slice(2);
const flags = new Set(rest.filter((a) => a.startsWith("--")));
const only = rest.filter((a) => !a.startsWith("--"));
const dryRun = flags.has("--dry-run");
const force = flags.has("--force");

const exists = (p) => stat(p).then(() => true, () => false);

async function readMarker(dir) {
  try {
    return JSON.parse(await readFile(join(dir, MARKER), "utf8"));
  } catch {
    return null;
  }
}

function parseFrontmatter(text) {
  const m = text.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n/);
  if (!m) return null;
  const data = {};
  for (const line of m[1].split(/\r?\n/)) {
    const kv = line.match(/^([A-Za-z_-]+):\s*(.*)$/);
    if (kv) data[kv[1]] = kv[2].replace(/^["']|["']$/g, "").trim();
  }
  return data;
}

async function validate(name) {
  const errors = [];
  if (!NAME_RE.test(name)) errors.push(`nome de pasta inválido (use a-z, 0-9 e -)`);
  const file = join(SOURCE, name, "SKILL.md");
  if (!(await exists(file))) return [...errors, "falta SKILL.md"];
  const fm = parseFrontmatter(await readFile(file, "utf8"));
  if (!fm) return [...errors, "SKILL.md sem frontmatter (--- ... ---)"];
  if (fm.name !== name) errors.push(`frontmatter name="${fm.name ?? ""}" diferente da pasta "${name}"`);
  if (!fm.description) errors.push("frontmatter sem description");
  return errors;
}

async function sourceSkills() {
  const entries = await readdir(SOURCE, { withFileTypes: true });
  const all = entries.filter((e) => e.isDirectory()).map((e) => e.name).sort();
  if (only.length === 0) return all;
  const missing = only.filter((n) => !all.includes(n));
  if (missing.length) {
    console.error(`skill não encontrada em skills/: ${missing.join(", ")}`);
    process.exit(1);
  }
  return only;
}

async function install() {
  const names = await sourceSkills();
  let failed = false;
  if (!dryRun) await mkdir(TARGET, { recursive: true });

  for (const name of names) {
    const errors = await validate(name);
    if (errors.length) {
      console.error(`✗ ${name}: ${errors.join("; ")}`);
      failed = true;
      continue;
    }
    const dest = join(TARGET, name);
    const present = await exists(dest);
    const marker = present ? await readMarker(dest) : null;
    if (present && !marker && !force) {
      console.warn(`! ${name}: ${dest} já existe e não foi instalada pelo kanto_kiryu — pulando (use --force)`);
      continue;
    }
    const action = present ? "atualizar" : "instalar";
    if (dryRun) {
      console.log(`· ${name}: ${action} → ${dest}`);
      continue;
    }
    // Copia para uma pasta temporária ao lado e troca de uma vez.
    const tmp = join(TARGET, `.${name}.tmp-${process.pid}`);
    await rm(tmp, { recursive: true, force: true });
    await cp(join(SOURCE, name), tmp, { recursive: true });
    await writeFile(
      join(tmp, MARKER),
      JSON.stringify({ source: join(SOURCE, name), installedAt: new Date().toISOString() }, null, 2) + "\n",
    );
    if (present) await rm(dest, { recursive: true, force: true });
    await rename(tmp, dest);
    console.log(`✓ ${name}: ${action === "instalar" ? "instalada" : "atualizada"} em ${dest}`);
  }
  if (failed) process.exit(1);
}

async function uninstall() {
  const names = await sourceSkills();
  for (const name of names) {
    const dest = join(TARGET, name);
    if (!(await exists(dest))) {
      console.log(`· ${name}: não instalada`);
      continue;
    }
    if (!(await readMarker(dest)) && !force) {
      console.warn(`! ${name}: ${dest} não foi instalada pelo kanto_kiryu — não removida (use --force)`);
      continue;
    }
    if (dryRun) {
      console.log(`· ${name}: remover ${dest}`);
      continue;
    }
    await rm(dest, { recursive: true, force: true });
    console.log(`✓ ${name}: removida`);
  }
}

async function list() {
  console.log(`origem:  ${SOURCE}\ndestino: ${TARGET}\n`);
  for (const name of await sourceSkills()) {
    const dest = join(TARGET, name);
    let state = "não instalada";
    if (await exists(dest)) {
      const marker = await readMarker(dest);
      state = marker ? `instalada (${marker.installedAt})` : "existe no destino, mas não é do kanto_kiryu";
    }
    const errors = await validate(name);
    console.log(`${errors.length ? "✗" : "✓"} ${name.padEnd(20)} ${state}${errors.length ? `  — ${errors.join("; ")}` : ""}`);
  }
}

async function check() {
  let failed = false;
  for (const name of await sourceSkills()) {
    const errors = await validate(name);
    console.log(errors.length ? `✗ ${name}: ${errors.join("; ")}` : `✓ ${name}`);
    failed ||= errors.length > 0;
  }
  if (failed) process.exit(1);
}

const commands = { install, uninstall, list, check };
if (!commands[command]) {
  console.error(`comando desconhecido: ${command} (use install | uninstall | list | check)`);
  process.exit(1);
}
await commands[command]();
