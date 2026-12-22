'use strict';
// Skill sections for the install wizard: core/skill-groups.json names the sections, the 83 source-command
// shims share one section, and any skill no section names lands in "Other".
const fs = require('node:fs');
const path = require('node:path');
const { skillNames } = require('./install-options.cjs');
const { describeFile } = require('./skill-describe.cjs');

const COMMANDS = 'Slash commands', OTHER = 'Other', COMMAND_PREFIX = 'source-command-';

/** { sections: [{ name, skills }], sets: [{ name, hint, skills }], languages: [{ name, skills }], locked: Set, describe(name) } for the skills installed from root. */
function loadGroups(root) {
  const catalogue = skillNames(root);
  const data = JSON.parse(fs.readFileSync(path.join(root, 'core', 'skill-groups.json'), 'utf8'));
  const sections = data.sections.map(section => ({ name: section.name, skills: section.skills.filter(name => catalogue.includes(name)) }));
  const placed = new Set(sections.flatMap(section => section.skills));
  const commands = catalogue.filter(name => name.startsWith(COMMAND_PREFIX));
  const other = catalogue.filter(name => !placed.has(name) && !commands.includes(name));
  sections.push({ name: COMMANDS, skills: commands });
  if (other.length) sections.push({ name: OTHER, skills: other });
  const locked = new Set(JSON.parse(fs.readFileSync(path.join(root, 'core', 'skills.json'), 'utf8')).listed);
  const kept = sections.filter(section => section.skills.length);
  // A set names sections ("*" = all) and may name single skills. Locked skills ride along so a set's count matches what installs.
  const sets = data.sets.map(set => {
    const skills = new Set(locked);
    for (const section of kept) if (set.sections.includes('*') || set.sections.includes(section.name)) section.skills.forEach(name => skills.add(name));
    for (const name of set.skills || []) if (catalogue.includes(name)) skills.add(name);
    return { name: set.name, hint: set.hint, skills: [...skills] };
  });
  const languages = data.languages.map(language => ({ name: language.name, skills: language.skills.filter(name => catalogue.includes(name)) }));
  return { sections: kept, sets, languages, locked, describe: name => describeFile(path.join(root, 'skills', name, 'SKILL.md')) };
}

module.exports = { loadGroups, COMMANDS, OTHER, COMMAND_PREFIX };
