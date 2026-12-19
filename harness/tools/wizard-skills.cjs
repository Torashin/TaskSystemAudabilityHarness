'use strict';
// The wizard's skills step: a menu of sections, and inside a section a list of skills to toggle.
const { parseNumbers, shorten } = require('./wizard-ui.cjs');

/** Open one section: numbers toggle skills, a selects all, n none, Enter goes back. */
async function sectionMenu(p, section, selected, groups) {
  for (;;) {
    p.say(`\n${section.name}`);
    section.skills.forEach((name, i) => {
      const mark = groups.locked.has(name) ? '[locked]' : selected.has(name) ? '[x]' : '[ ]';
      p.say(`${String(i + 1).padStart(3)}. ${mark} ${name} — ${shorten(groups.describe(name), 60)}`);
    });
    const reply = (await p.ask('Numbers to toggle (3, 4 5, 3-7), a = all, n = none, Enter = back: ')).toLowerCase();
    if (reply === '') return;
    if (reply === 'a') { section.skills.forEach(name => selected.add(name)); continue; }
    if (reply === 'n') { section.skills.forEach(name => { if (!groups.locked.has(name)) selected.delete(name); }); continue; }
    let numbers;
    try { numbers = parseNumbers(reply, section.skills.length); } catch (error) { p.say(error.message); continue; }
    for (const number of numbers) {
      const name = section.skills[number - 1];
      if (groups.locked.has(name)) p.say(`${name} is locked: the task commands depend on it, so it stays installed.`);
      else if (selected.has(name)) selected.delete(name);
      else selected.add(name);
    }
  }
}

/** Walk the sections until Enter. Returns the names left out, for --exclude-skills. */
async function skillsStep(p, answers, groups) {
  const all = groups.sections.flatMap(section => section.skills);
  const selected = new Set(all.filter(name => !answers.excluded.includes(name)));
  groups.locked.forEach(name => selected.add(name));
  for (;;) {
    const kept = all.filter(name => selected.has(name)).length;
    p.say(`\nSkills: ${kept} of ${all.length} will be installed.`);
    groups.sections.forEach((section, i) => {
      const count = section.skills.filter(name => selected.has(name)).length;
      p.say(`${String(i + 1).padStart(3)}. [${count === section.skills.length ? 'x' : count ? '~' : ' '}] ${section.name} (${count}/${section.skills.length})`);
    });
    const reply = (await p.ask('Section number to open, a = select all, n = select none, Enter = continue: ')).toLowerCase();
    if (reply === '') break;
    if (reply === 'a') { all.forEach(name => selected.add(name)); continue; }
    if (reply === 'n') { all.forEach(name => { if (!groups.locked.has(name)) selected.delete(name); }); continue; }
    if (!/^\d+$/.test(reply) || reply < 1 || reply > groups.sections.length) { p.say(`Type a section number from 1 to ${groups.sections.length}, a, n, or press Enter.`); continue; }
    await sectionMenu(p, groups.sections[reply - 1], selected, groups);
  }
  answers.excluded = all.filter(name => !selected.has(name));
}

module.exports = { skillsStep };
