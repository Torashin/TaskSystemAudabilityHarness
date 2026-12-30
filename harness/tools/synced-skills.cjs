'use strict';
// Skills that do not come from the harness: the claude.ai skills the Claude app syncs into
// <CLAUDE_CONFIG_DIR>/skills/synced/<bucket-id>/<skill>/SKILL.md, the Codex built-ins in skills/.system,
// and the owner's own skills in old backups. Finding them is read-only; the install moves and links them.
const fs = require('node:fs');
const path = require('node:path');
const { CATALOG_FOLDER, catalogDir, removeLink, exists } = require('./skill-catalogs.cjs');
const { describeFile } = require('./skill-describe.cjs');

const SYNCED = 'synced', SYSTEM = '.system';
const realOf = file => { try { return fs.realpathSync(file); } catch { return null; } };
const isDir = file => fs.lstatSync(file, { throwIfNoEntry: false })?.isDirectory() === true;
const folders = dir => { try { return fs.readdirSync(dir, { withFileTypes: true }).filter(entry => !entry.name.startsWith('.') && (entry.isDirectory() || entry.isSymbolicLink())).map(entry => entry.name).sort(); } catch { return []; } };

/** Where an install keeps its catalogues: the isolated profile, or the home's .agents folder. */
const baseOf = (home, isolated) => isolated ? path.join(home, '.agents', 'coding-harness') : path.join(home, '.agents');

/** The skills under one synced folder: [{ bucket, name, dir, description }], by name. */
function listSynced(dir) {
  const out = [];
  for (const bucket of folders(dir)) {
    for (const name of folders(path.join(dir, bucket))) {
      const file = path.join(dir, bucket, name, 'SKILL.md');
      if (fs.existsSync(file)) out.push({ bucket, name, dir: path.join(dir, bucket, name), description: describeFile(file) });
    }
  }
  return out.sort((a, b) => a.name < b.name ? -1 : a.name > b.name ? 1 : 0);
}

/** The first folder (the install's own, then the one its links reach, then the harness's) that holds synced skills. */
function findSynced(root, home, isolated) {
  const base = baseOf(home, isolated);
  const places = [path.join(catalogDir(base, 'claude'), SYNCED), path.join(base, '.claude', 'skills', SYNCED), path.join(root, 'skills', SYNCED), path.join(home, '.claude', 'skills', SYNCED)];
  for (const dir of places) {
    const skills = fs.existsSync(dir) ? listSynced(dir) : [];
    if (skills.length) return { dir, skills };
  }
  return { dir: null, skills: [] };
}

/** The first of `dirs` that holds a real `name` folder, resolved through the links the install replaces. */
const previousFolder = (dirs, name) => dirs.map(dir => realOf(dir)).filter(Boolean).map(dir => path.join(dir, name)).find(isDir) || null;

/** Codex's built-in skills: how many, and the folder they are in, from the install or an earlier home. */
function findBuiltins(root, home, isolated) {
  const base = baseOf(home, isolated);
  const places = [path.join(catalogDir(base, 'codex'), SYSTEM), path.join(base, '.codex', 'skills', SYSTEM), path.join(root, 'skills', SYSTEM), path.join(home, '.codex', 'skills', SYSTEM)];
  const dir = places.find(place => fs.existsSync(place)) || null;
  return { dir, names: dir ? folders(dir).filter(name => fs.existsSync(path.join(dir, name, 'SKILL.md'))) : [] };
}

/** The owner's skills in the newest backup that has any: { dir, names }. Names only; nothing here is installed. */
function backupSkills(home) {
  const backups = path.join(home, '.agents', 'harness-backups');
  const names = fs.existsSync(backups) ? fs.readdirSync(backups).sort().reverse() : [];
  for (const name of names) {
    const found = new Set();
    for (const where of ['.codex/skills', '.claude/skills', '.agents/skills']) {
      const dir = path.join(backups, name, where);
      if (!isDir(dir)) continue;
      for (const skill of fs.readdirSync(dir)) {
        if (!skill.startsWith('.') && skill !== SYNCED && isDir(path.join(dir, skill)) && fs.existsSync(path.join(dir, skill, 'SKILL.md'))) found.add(skill);
      }
    }
    if (found.size) return { dir: path.join(backups, name), names: [...found].sort() };
  }
  return { dir: null, names: [] };
}

function moveDir(from, to) {
  try { fs.renameSync(from, to); } catch {
    fs.cpSync(from, to, { recursive: true });
    try { fs.rmSync(from, { recursive: true, force: true }); } catch (error) { console.error('Copied ' + from + ' but could not remove it: ' + error.message); }
  }
}

/**
 * Give Claude's catalogue its real `synced` folder. One already there stays. Otherwise the first folder in
 * `sources` moves in, after a copy in backupDir/synced-skills; with none, an empty folder is made for the
 * Claude app to write into. Returns a function that moves the folder back.
 */
function adoptSynced(dest, sources, backupDir, note) {
  if (exists(dest)) return () => {};
  const source = sources.find(isDir);
  if (!source) { fs.mkdirSync(dest, { recursive: true }); return () => {}; }
  fs.mkdirSync(path.dirname(dest), { recursive: true });
  fs.cpSync(source, path.join(backupDir, 'synced-skills'), { recursive: true });
  note?.('moved', source, dest);
  moveDir(source, dest);
  return () => { if (!exists(source)) moveDir(dest, source); };
}

/** Remove a link, or a folder of nothing but links; anything else in the way is the owner's and stops the install. */
function clearLinks(target) {
  const stat = fs.lstatSync(target, { throwIfNoEntry: false });
  if (!stat) return;
  if (stat.isSymbolicLink()) return removeLink(target);
  if (!stat.isDirectory()) throw new Error('Conflicting file in Codex skills: ' + target);
  for (const name of fs.readdirSync(target)) clearLinks(path.join(target, name));
  fs.rmdirSync(target);
}

/**
 * Show Codex the synced skills. With none withheld its `synced` is one link to Claude's folder, so skills
 * the Claude app syncs later reach it. Otherwise it is a folder of <bucket>/<skill> links to the shared ones.
 */
function shareSynced(claudeSynced, codexCatalog, withhold) {
  const dest = path.join(codexCatalog, SYNCED);
  clearLinks(dest);
  if (!withhold.length) return fs.symlinkSync(claudeSynced, dest, 'junction');
  for (const skill of listSynced(claudeSynced).filter(item => !withhold.includes(item.name))) {
    fs.mkdirSync(path.join(dest, skill.bucket), { recursive: true });
    fs.symlinkSync(skill.dir, path.join(dest, skill.bucket, skill.name), 'junction');
  }
}

/** Codex keeps its built-ins in skills/.system; copy them across from wherever the home had them. */
function carryBuiltins(codexCatalog, previousDirs) {
  const dest = path.join(codexCatalog, SYSTEM);
  const source = !exists(dest) && previousFolder(previousDirs, SYSTEM);
  if (source) fs.cpSync(source, dest, { recursive: true });
}

module.exports = { SYNCED, SYSTEM, CATALOG_FOLDER, baseOf, listSynced, findSynced, findBuiltins, backupSkills, previousFolder, adoptSynced, shareSynced, carryBuiltins };
