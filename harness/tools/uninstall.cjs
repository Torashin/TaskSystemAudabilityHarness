'use strict';
// Undo tools/install.cjs. Nothing is deleted: links are removed, files in use are moved into a new
// backup folder, and what the install replaced is moved back from the install's backup folder.
const fs = require('node:fs');
const path = require('node:path');
const { isRetiredCommands } = require('./skill-visibility.cjs');
const USAGE = 'usage: node tools/uninstall.cjs [home] [installation.json]';
const args = process.argv.slice(2);
if (args.length > 2 || args.some(arg => arg.startsWith('-'))) { console.error(USAGE); process.exit(1); }
const dedicatedRecord = args[0] && path.resolve(args[0], '.agents/harness-installation.json');
const installationFile = args[1] || (dedicatedRecord && fs.existsSync(dedicatedRecord) ? dedicatedRecord : path.resolve(__dirname, '..', 'installation.json'));
// Without a record a second run would move the files the first run put back.
if (!fs.existsSync(installationFile)) { console.error('No install record at ' + installationFile + ': nothing to undo.'); process.exit(1); }
const { home: recordedHome, restore, restores = {}, unfinished, created = [], providers = ['claude', 'codex'] } = JSON.parse(fs.readFileSync(installationFile, 'utf8'));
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
/** The backup that holds a path as it was before the harness: a later install's for some, the first one's for the rest. */
const originalOf = relative => restores[relative] || restores[relative === '.agents/skills' ? '.codex' : relative.split('/')[0]] || original;
const saved = path.join(backups, new Date().toISOString().replace(/[:.]/g, '-') + '-uninstall');
fs.mkdirSync(saved, { recursive: true });
for (const relative of touched) {
  const target = path.join(home, relative);
  const stat = fs.lstatSync(target, { throwIfNoEntry: false });
  if (!stat) continue;
  // An install that was cut off had not reached this one: it is still the owner's.
  if (unfinished && !created.includes(relative) && !fs.lstatSync(path.join(original, relative), { throwIfNoEntry: false })) continue;
  // Only an older install linked commands; anything else there is the owner's.
  if (relative.endsWith('/commands') && !isRetiredCommands(target)) continue;
  if (stat.isSymbolicLink()) { fs.unlinkSync(target); continue; }
  // install.cjs no longer creates ~/.claude/agents, so a real folder there is the owner's.
  if (relative === '.claude/agents') continue;
  fs.mkdirSync(path.dirname(path.join(saved, relative)), { recursive: true });
  fs.renameSync(target, path.join(saved, relative));
}
for (const relative of touched.filter(originalOf)) {
  const copy = path.join(originalOf(relative), relative);
  if (fs.lstatSync(copy, { throwIfNoEntry: false }) && !fs.lstatSync(path.join(home, relative), { throwIfNoEntry: false })) fs.renameSync(copy, path.join(home, relative));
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
      fs.cpSync(syncedSaved, path.join(claudeSkills, 'synced'), { recursive: true });
      syncedTo = path.join(claudeSkills, 'synced');
    }
  } catch (error) { console.error('Synced skills stay in ' + syncedSaved + ' (' + error.message + ')'); }
}
fs.rmSync(installationFile);
console.log(JSON.stringify({ uninstalled: home, restoredFrom: original || null, ...(Object.keys(restores).length && { alsoRestoredFrom: [...new Set(Object.values(restores))] }), saved, ...(syncedTo && { syncedSkillsCopiedTo: syncedTo }) }));
