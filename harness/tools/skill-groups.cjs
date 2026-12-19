'use strict';
// Skill sections for the install wizard: core/skill-groups.json names the sections, the 83 source-command
// shims share one section, and any skill no section names lands in "Other".
const fs = require('node:fs');
const path = require('node:path');
const { skillNames } = require('./install-options.cjs');
const { describeFile } = require('./skill-describe.cjs');

const COMMANDS = 'Slash commands', OTHER = 'Other', COMMAND_PREFIX = 'source-command-';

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
  return { sections: sections.filter(section => section.skills.length), locked, describe: name => describeFile(path.join(root, 'skills', name, 'SKILL.md')) };
}

module.exports = { loadGroups, COMMANDS, OTHER, COMMAND_PREFIX };
