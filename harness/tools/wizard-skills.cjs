'use strict';
const { choose, parseNumbers, tickHelp, shorten } = require('./wizard-ui.cjs');
const { startFrom, languagePicker } = require('./wizard-skill-sets.cjs');
const { COMMAND_PREFIX } = require('./skill-visibility.cjs');

function harnessSelection(all, excluded) {
  const selected = all.filter(name => !excluded.includes(name));
  const commands = selected.filter(name => name.startsWith(COMMAND_PREFIX)).length;
  const skills = selected.length - commands;
  return `${skills} skill${skills === 1 ? '' : 's'} and ${commands} slash command${commands === 1 ? '' : 's'}`;
}

/** Open one section: numbers toggle skills, a selects all, n none, Enter goes back. */
async function sectionMenu(p, section, selected, groups) {
  for (;;) {
    p.say(`\n${section.name}`);
    section.skills.forEach((name, i) => {
      const mark = groups.locked.has(name) ? '[locked]' : selected.has(name) ? '[x]' : '[ ]';
      p.say(`${String(i + 1).padStart(3)}. ${mark} ${name} — ${shorten(groups.describe(name), 60)}`);
    });
    p.say('[x] will be installed, [ ] will not.');
    tickHelp(p);
    const reply = (await p.ask('Your choice: ')).toLowerCase();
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

/** Starting set, then languages, then the sections until Enter. Sets answers.excluded to the names left out, for --exclude-skills. */
async function harnessSkills(p, answers, groups) {
  const all = groups.sections.flatMap(section => section.skills);
  const selected = new Set(all.filter(name => !answers.excluded.includes(name)));
  groups.locked.forEach(name => selected.add(name));
  await startFrom(p, selected, all, groups);
  await languagePicker(p, selected, all, groups);
  for (;;) {
    const kept = all.filter(name => selected.has(name)).length;
    p.say(`\nHarness skills: ${kept} of ${all.length} will be installed.`);
    groups.sections.forEach((section, i) => {
      const count = section.skills.filter(name => selected.has(name)).length;
      p.say(`${String(i + 1).padStart(3)}. [${count === section.skills.length ? 'x' : count ? '~' : ' '}] ${section.name} (${count}/${section.skills.length})`);
    });
    p.say('Type a section number to open it. a = all, n = none, Enter = done.');
    const reply = (await p.ask('Your choice: ')).toLowerCase();
    if (reply === '') break;
    if (reply === 'a') { all.forEach(name => selected.add(name)); continue; }
    if (reply === 'n') { all.forEach(name => { if (!groups.locked.has(name)) selected.delete(name); }); continue; }
    if (!/^\d+$/.test(reply) || reply < 1 || reply > groups.sections.length) { p.say(`Type a section number from 1 to ${groups.sections.length}, a, n, or press Enter.`); continue; }
    await sectionMenu(p, groups.sections[reply - 1], selected, groups);
  }
  answers.excluded = all.filter(name => !selected.has(name));
}

/** The synced skills Codex shares: a list to toggle. answers.withholdSynced holds the names it does not get. */
async function syncedMenu(p, answers, names) {
  const withheld = new Set(answers.withholdSynced);
  for (;;) {
    p.say('\nYour claude.ai skills');
    p.say('These come from the Claude app. Claude Code always has them; tick the ones Codex should also see. New skills reach Codex automatically only while all are shared.');
    names.forEach((skill, i) => p.say(`${String(i + 1).padStart(3)}. [${withheld.has(skill.name) ? ' ' : 'x'}] ${skill.name} — ${shorten(skill.description, 60)}`));
    p.say('[x] Codex can use it, [ ] only Claude Code can.');
    tickHelp(p);
    const reply = (await p.ask('Your choice: ')).toLowerCase();
    if (reply === '') break;
    if (reply === 'a') { withheld.clear(); continue; }
    if (reply === 'n') { names.forEach(skill => withheld.add(skill.name)); continue; }
    let numbers;
    try { numbers = parseNumbers(reply, names.length); } catch (error) { p.say(error.message); continue; }
    for (const number of numbers) {
      const name = names[number - 1].name;
      if (withheld.has(name)) withheld.delete(name); else withheld.add(name);
    }
  }
  answers.withholdSynced = [...withheld].sort();
}

async function skillsStep(p, answers, groups, sources) {
  const all = groups.sections.flatMap(section => section.skills);
  const claude = answers.providers.includes('claude'), codex = answers.providers.includes('codex');
  const synced = claude ? sources.synced.skills.filter((skill, i, list) => list.findIndex(other => other.name === skill.name) === i) : [];
  answers.withholdSynced = answers.withholdSynced.filter(name => synced.some(skill => skill.name === name));
  for (;;) {
    const options = [{
      label: 'Choose harness skills and slash commands',
      hint: `Selected: ${harnessSelection(all, answers.excluded)}. Includes the required experiment-queue skill.`,
    }];
    if (codex && synced.length) options.push({
      label: 'Choose which of your Claude skills Codex can use',
      hint: `Codex will get ${synced.length - answers.withholdSynced.length} of ${synced.length}. Claude Code keeps all ${synced.length}.`,
    });
    options.push({ label: 'Continue with these choices' });
    const next = options.length - 1;
    const pick = await choose(p, { title: '\nStep 2 of 4. Choose skills', options, def: next });
    if (pick === next) return;
    if (pick === 0) await harnessSkills(p, answers, groups);
    else await syncedMenu(p, answers, synced);
  }
}

module.exports = { harnessSelection, skillsStep };
