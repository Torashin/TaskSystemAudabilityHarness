'use strict';
// What each assistant sees of the harness's skills and commands, for the system-wide and isolated paths of
// tools/install.cjs alike. `exclude` is the owner's --exclude-skills: folder names, with source-command-<name>
// standing for command <name>.
//   installed skills           name and description in every chat (Claude: no override; Codex: enabled), so the
//                              model can tell when to use one; core/skills.json's listed are always installed
//   installed commands         Claude runs them only by /<name>; Codex lists their source-command copies
//   left out                   no catalogue link; Claude's override "off" for a command, which it reads from commands/
const fs = require('node:fs');
const path = require('node:path');

const HIDDEN = 'user-invocable-only', NAME_ONLY = 'name-only', OFF = 'off';
// NAME_ONLY stays in SET_BY_US so a reinstall retires the name-only entries earlier installs wrote.
const SET_BY_US = [HIDDEN, NAME_ONLY, OFF];
const COMMAND_PREFIX = 'source-command-';
const readProfile = root => JSON.parse(fs.readFileSync(path.join(root, 'core', 'skills.json'), 'utf8'));
// Claude reads commands/ itself; source-command-* are their Codex copies.
const codexOnly = name => name.startsWith(COMMAND_PREFIX);
// Codex has no way for a skill to set the thinking level.
const claudeOnly = name => name.startsWith('effort-');
const skillFolders = root => fs.readdirSync(path.join(root, 'skills')).filter(name => fs.existsSync(path.join(root, 'skills', name, 'SKILL.md')));

/** Claude's wanted skillOverrides, { name: value }. Stock names keep Claude's own setting: an override would hide the built-in too. */
function wantedOverrides(root, exclude = []) {
  const profile = readProfile(root);
  const keep = new Set([...profile.listed, ...profile.stockSkills]);
  const wanted = {};
  for (const name of fs.readdirSync(path.join(root, 'commands')).filter(name => name.endsWith('.md')).map(name => name.slice(0, -3))) {
    wanted[name] = exclude.includes(COMMAND_PREFIX + name) ? OFF : HIDDEN;
  }
  for (const name of skillFolders(root)) if (!codexOnly(name) && !exclude.includes(name)) delete wanted[name];
  return Object.fromEntries(Object.keys(wanted).sort().filter(name => !keep.has(name)).map(name => [name, wanted[name]]));
}

/** The owner's overrides kept, a previous install's unchanged ones (`previous`: names) retired, then this install's added. */
function mergeOverrides(current = {}, previous = [], wanted = {}) {
  const next = Object.fromEntries(Object.entries(current).filter(([name, value]) => !(previous.includes(name) && SET_BY_US.includes(value))));
  for (const [name, value] of Object.entries(wanted)) next[name] ??= value;
  return next;
}

/** Skills Codex keeps enabled: every installed one. */
const codexListed = (root, exclude = []) => skillFolders(root).filter(name => !exclude.includes(name));

module.exports = { HIDDEN, NAME_ONLY, OFF, SET_BY_US, COMMAND_PREFIX, readProfile, codexOnly, claudeOnly, wantedOverrides, mergeOverrides, codexListed };
