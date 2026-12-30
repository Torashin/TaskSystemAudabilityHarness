'use strict';
// Undo tools/install.cjs. Nothing is deleted: links are removed, files in use are moved into a new
// backup folder, and what the install replaced is moved back from the install's backup folder.
const fs = require('node:fs');
const path = require('node:path');
const { isRetiredCommands } = require('./skill-visibility.cjs');
const { removeLink } = require('./skill-catalogs.cjs');
const { isHarnessFile } = require('./install-ownership.cjs');
const journals = require('./install-journal.cjs');
const USAGE = 'usage: node tools/uninstall.cjs [home] [installation.json]';
const args = process.argv.slice(2);
if (args.length > 2 || args.some(arg => arg.startsWith('-'))) { console.error(USAGE); process.exit(1); }
const primaryRecord = path.resolve(__dirname, '..', 'installation.json');
const dedicatedRecord = path.resolve(args[0] || require('node:os').homedir(), '.agents/harness-installation.json');
const installationFile = args[1] || ([dedicatedRecord, dedicatedRecord + '.unfinished'].some(file => fs.existsSync(file)) ? dedicatedRecord : primaryRecord);
let record;
try {
  if (journals.settle(installationFile, args[0]) && !fs.existsSync(installationFile)) {
    console.log(JSON.stringify({ uninstalled: 'an install that was cut off' }));
    process.exit(0);
  }
  record = journals.readRecord(installationFile);
} catch (error) { console.error(error.message); process.exit(1); }
// Without a record a second run would move the files the first run put back.
if (!record) { console.error('No install record at ' + installationFile + ': nothing to undo.'); process.exit(1); }
const { home: recordedHome, restore, restores = {}, unfinished, created = [], providers = ['claude', 'codex'] } = record;
if (typeof recordedHome !== 'string' || !recordedHome) { console.error('No home in install record at ' + installationFile + '.'); process.exit(1); }
const home = path.resolve(recordedHome);
if (args[0] && path.relative(home, path.resolve(args[0]))) {
  console.error('The supplied home does not match the recorded home: ' + home);
  process.exit(1);
}
// Every path install.cjs links, writes or moves away, relative to home. A record that names providers
// covers only those: the other assistant's folder holds the owner's own files, which stay where they are.
const touched = [
  ...['scripts', 'skills', 'commands', 'task-system', 'output-styles', 'agents'].flatMap(dir => providers.map(provider => '.' + provider + '/' + dir)),
  ...providers.flatMap(provider => ['.' + provider + '/harness-env.json']),
  ...(providers.includes('claude') ? ['.claude/rules', '.claude/CLAUDE.md', '.claude/AGENTS.md', '.claude/settings.json'] : []),
  ...(providers.includes('codex') ? ['.codex/rules', '.agents/skills', '.codex/AGENTS.md', '.codex/hooks.json', '.codex/config.toml'] : []),
  '.agents/harness-skill-catalog',
];
const backups = path.join(home, '.agents', 'harness-backups');
// The record names the backup that holds the home as it was before the harness. An older record does
// not: then it is the first folder after the last uninstall, since reinstalls back up the harness's own files.
function firstAfterUninstall() {
  const names = fs.existsSync(backups) ? fs.readdirSync(backups).sort() : [];
  const name = names.slice(names.findLastIndex(n => n.endsWith('-uninstall')) + 1).find(n => fs.statSync(path.join(backups, n)).isDirectory());
  return name && path.join(backups, name);
}
const original = restore || firstAfterUninstall();
/**
 * Where a path is kept as it was before the harness: a later install's backup for some, the first one's for the rest.
 * An older record can leave out what a later install moved aside, so the backups since are searched for something of the owner's.
 */
function originalOf(relative) {
  const from = restores[relative] || restores[relative === '.agents/skills' ? '.codex' : relative.split('/')[0]] || original;
  if (!from) return null;
  const binding = path.join(from, '.bindings', relative), copy = path.join(from, relative);
  if (lstat(binding)?.isSymbolicLink() && !isHarnessFile(binding)) return binding;
  if (lstat(copy)) return copy;
  if (relative === '.agents/harness-skill-catalog' || !fs.existsSync(backups)) return null;
  const later = fs.readdirSync(backups).sort().filter(name => name > path.basename(from) && /^[\dTZ-]+$/.test(name)).map(name => path.join(backups, name, relative));
  return later.find(file => lstat(file) && !isHarnessFile(file)) || null;
}
const lstat = file => fs.lstatSync(file, { throwIfNoEntry: false });
/** The whole job, decided before anything changes: what goes from each path and what comes back. */
function makePlan() {
  const plan = [];
  for (const relative of touched) {
    const target = path.join(home, relative), stat = lstat(target), copy = originalOf(relative);
    // An install that was cut off had not reached this one: it is still the owner's.
    if (stat && unfinished && !created.includes(relative) && !lstat(path.join(original, relative))) continue;
    // Only an older install linked commands; anything else there is the owner's.
    if (stat && relative.endsWith('/commands') && !isRetiredCommands(target)) continue;
    // The installer makes links and its own instruction files here, so anything else was put there by the owner since.
    if (stat && !/settings\.json$|config\.toml$|harness-env\.json$/.test(relative) && !isHarnessFile(target)) continue;
    if (stat || copy) plan.push({ relative, copy });
  }
  return plan;
}
// The plan goes into the record first, so that an uninstall that is cut off can be finished by running it again.
const job = record.uninstalling || { saved: path.join(backups, new Date().toISOString().replace(/[:.]/g, '-') + '-uninstall'), plan: makePlan() };
const { saved, plan } = job;
if (!record.uninstalling) journals.writeAtomic(installationFile, JSON.stringify({ ...record, uninstalling: job }, null, 2) + '\n');
fs.mkdirSync(saved, { recursive: true });
for (const { relative, copy } of plan) {
  const target = path.join(home, relative), dest = path.join(saved, relative), stat = lstat(target);
  if (copy && !lstat(copy)) continue; // already given back
  if (stat?.isSymbolicLink()) removeLink(target);
  else if (stat) {
    if (!lstat(dest)) { fs.mkdirSync(path.dirname(dest), { recursive: true }); fs.renameSync(target, dest); }
    else if (copy) journals.setAside(target, path.dirname(dest));
  }
  if (copy) { fs.mkdirSync(path.dirname(target), { recursive: true }); fs.renameSync(copy, target); }
}
// Claude's synced skills (claude.ai) lived in the catalogue that was just moved into `saved`. Copy them to where Claude
// looks now, unless a synced folder is already there; the moved catalogue keeps the originals either way.
const syncedSaved = path.join(saved, '.agents', 'harness-skill-catalog', 'claude', 'synced');
let syncedTo = null;
if (providers.includes('claude') && fs.existsSync(syncedSaved) && fs.readdirSync(syncedSaved).length) {
  const claudeSkills = path.join(home, '.claude', 'skills');
  try {
    if (!fs.existsSync(path.join(claudeSkills, 'synced'))) {
      fs.mkdirSync(claudeSkills, { recursive: true });
      const partial = path.join(claudeSkills, '.synced-partial');
      fs.rmSync(partial, { recursive: true, force: true });
      fs.cpSync(syncedSaved, partial, { recursive: true });
      fs.renameSync(partial, path.join(claudeSkills, 'synced'));
      syncedTo = path.join(claudeSkills, 'synced');
    }
  } catch (error) { console.error('Synced skills stay in ' + syncedSaved + ' (' + error.message + ')'); }
}
fs.rmSync(installationFile);
const also = [...new Set(plan.filter(item => item.copy).map(item => path.join(backups, path.relative(backups, item.copy).split(path.sep)[0])))].filter(folder => folder !== original);
console.log(JSON.stringify({ uninstalled: home, restoredFrom: original || null, ...(also.length && { alsoRestoredFrom: also }), saved, ...(syncedTo && { syncedSkillsCopiedTo: syncedTo }) }));
