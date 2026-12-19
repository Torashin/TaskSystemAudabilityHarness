'use strict';
// Skill sections for the install wizard: core/skill-groups.json names the sections, the 83 source-command
// shims share one section, and any skill no section names lands in "Other".
const fs = require('node:fs');
const path = require('node:path');
const { skillNames } = require('./install-options.cjs');

const COMMANDS = 'Slash commands', OTHER = 'Other', COMMAND_PREFIX = 'source-command-';

/** The description line of a skill's front matter, folded or quoted forms included. */
function describe(root, name) {
  const text = fs.readFileSync(path.join(root, 'skills', name, 'SKILL.md'), 'utf8');
  const front = /^---\r?\n([\s\S]*?)\r?\n---/.exec(text);
  const lines = front ? front[1].split(/\r?\n/) : [];
  const at = lines.findIndex(line => /^description:/.test(line));
  if (at < 0) return '';
  let value = lines[at].replace(/^description:\s*/, '');
  if (/^[>|][-+]?$/.test(value)) {
    const folded = [];
    for (const line of lines.slice(at + 1)) { if (!/^\s+\S/.test(line)) break; folded.push(line.trim()); }
    value = folded.join(' ');
  }
  return value.replace(/^(["'])(.*)\1$/, '$2').replace(/\s+/g, ' ').trim();
}

/** { sections: [{ name, skills }], locked: Set, describe(name) } for the skills installed from root. */
function loadGroups(root) {
  const catalogue = skillNames(root);
  const listed = JSON.parse(fs.readFileSync(path.join(root, 'core', 'skill-groups.json'), 'utf8')).sections;
  const sections = listed.map(section => ({ name: section.name, skills: section.skills.filter(name => catalogue.includes(name)) }));
  const placed = new Set(sections.flatMap(section => section.skills));
  const commands = catalogue.filter(name => name.startsWith(COMMAND_PREFIX));
  const other = catalogue.filter(name => !placed.has(name) && !commands.includes(name));
  sections.push({ name: COMMANDS, skills: commands });
  if (other.length) sections.push({ name: OTHER, skills: other });
  const locked = new Set(JSON.parse(fs.readFileSync(path.join(root, 'core', 'skills.json'), 'utf8')).listed);
  return { sections: sections.filter(section => section.skills.length), locked, describe: name => describe(root, name) };
}

module.exports = { loadGroups, describe, COMMANDS, OTHER, COMMAND_PREFIX };
