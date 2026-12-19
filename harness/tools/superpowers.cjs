'use strict';
const fs = require('node:fs');
const path = require('node:path');
const { hash } = require('./render.cjs');

function verifiedSkills(plugin) {
  const pins = require('../core/superpowers.json');
  for (const [name, digest] of Object.entries(pins)) {
    const dir = path.join(plugin, name);
    const files = [];
    for (const entry of fs.readdirSync(dir, { recursive: true, withFileTypes: true })) {
      if (entry.isDirectory()) continue;
      const file = path.join(entry.parentPath, entry.name);
      if (!entry.isFile()) throw new Error('Unexpected Superpowers release entry: ' + file);
      files.push([path.relative(dir, file).split(path.sep).join('/'), hash(fs.readFileSync(file))]);
    }
    files.sort(([a], [b]) => a < b ? -1 : a > b ? 1 : 0);
    if (hash(JSON.stringify(files)) !== digest) throw new Error('Superpowers 7.0.2 checksum mismatch for ' + name);
  }
  const dir = path.join(plugin, 'skills');
  return fs.readdirSync(dir).filter(name => fs.existsSync(path.join(dir, name, 'SKILL.md')))
    .map(name => [name, fs.realpathSync(path.join(dir, name))]);
}

const catalogName = '.combined-skills';
const managedFile = '.combined-skill-links.json';

function managedSkillLinks(catalog) {
  const receipt = path.join(path.dirname(catalog), managedFile);
  if (path.basename(catalog) !== catalogName || !fs.existsSync(receipt)) return [];
  const links = new Map(JSON.parse(fs.readFileSync(receipt, 'utf8')));
  return fs.readdirSync(catalog).filter(name => {
    const dir = path.join(catalog, name);
    return links.has(name) && fs.lstatSync(dir).isSymbolicLink() && fs.readlinkSync(dir) === links.get(name);
  }).map(name => [name, links.get(name)]);
}

function userSkills(backup) {
  if (!backup || !fs.existsSync(path.join(backup, managedFile))) return [];
  const catalog = path.join(backup, catalogName);
  const managed = new Map(managedSkillLinks(catalog));
  const keep = [];
  for (const name of fs.readdirSync(catalog)) {
    const dir = path.join(catalog, name);
    if (managed.has(name)) continue;
    if (fs.statSync(dir).isDirectory()) keep.push([name, fs.realpathSync(dir)]);
  }
  return keep;
}

// Write new bindings before switching the three profile links. The previous catalog stays available for rollback.
// `exclude` names harness skills to leave out. Folders that are not skills (synced, .trash) always pass through.
function skillCatalog(base, backup, extras, previousBackup, exclude = []) {
  const user = userSkills(previousBackup);
  if (!extras.length && !user.length && !exclude.length) return base;
  const managed = fs.readdirSync(base).filter(name => !exclude.includes(name)).map(name => [name, path.join(base, name)])
    .filter(([, file]) => fs.statSync(file).isDirectory()).concat(extras);
  const catalog = path.join(backup, catalogName);
  fs.mkdirSync(catalog, { recursive: true });
  for (const [name, source] of [...managed, ...user]) {
    const target = path.join(catalog, name);
    if (fs.lstatSync(target, { throwIfNoEntry: false })) throw new Error('Conflicting skill in profile: ' + name);
    fs.symlinkSync(source, target, 'junction');
  }
  fs.writeFileSync(path.join(backup, managedFile), JSON.stringify(managed));
  return catalog;
}

module.exports = { verifiedSkills, skillCatalog, managedSkillLinks };
