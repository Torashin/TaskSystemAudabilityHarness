'use strict';
// The wizard's skills step: a menu of skill sources. The harness's own skills open as sections with a list
// of skills to toggle; the claude.ai skills open as a list that sets which of them Codex also sees.
const { parseNumbers, shorten } = require('./wizard-ui.cjs');
const { startFrom, languagePicker } = require('./wizard-skill-sets.cjs');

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
    const reply = (await p.ask('Section number to open, a = select all, n = select none, Enter = back: ')).toLowerCase();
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
    const reply = (await p.ask('Numbers to toggle (3, 4 5, 3-7), a = share all, n = share none, Enter = back: ')).toLowerCase();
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

const NAMES = { claude: 'Claude Code', codex: 'Codex' };
/** "Claude Code and Codex", or "Claude Code only" when the install covers one assistant. */
const who = providers => providers.length > 1 ? 'Claude Code and Codex' : NAMES[providers[0]] + ' only';

/** The skills step: one line per source that matters for the chosen assistants. Sources come from synced-skills.cjs. */
async function skillsStep(p, answers, groups, sources) {
  const all = groups.sections.flatMap(section => section.skills);
  const claude = answers.providers.includes('claude'), codex = answers.providers.includes('codex');
  const synced = claude ? sources.synced.skills.filter((skill, i, list) => list.findIndex(other => other.name === skill.name) === i) : [];
  answers.withholdSynced = answers.withholdSynced.filter(name => synced.some(skill => skill.name === name));
  for (;;) {
    const kept = all.length - answers.excluded.length;
    const open = [];
    p.say('\nSkills by source. A line with a number opens that source.');
    open.push(() => harnessSkills(p, answers, groups));
    p.say(`${String(open.length).padStart(3)}. Harness skills — ${who(answers.providers)} — ${kept} of ${all.length}`);
    if (claude && !synced.length) p.say('     Your claude.ai skills — none synced yet');
    else if (claude && !codex) p.say(`     Your claude.ai skills — Claude Code only — ${synced.length}, always on`);
    else if (claude) {
      open.push(() => syncedMenu(p, answers, synced));
      p.say(`${String(open.length).padStart(3)}. Your claude.ai skills — Claude Code always; Codex: ${synced.length - answers.withholdSynced.length} of ${synced.length} shared`);
    }
    if (codex) p.say(`     Codex built-in skills — Codex only — ${sources.builtins.names.length ? sources.builtins.names.length + ', always on' : 'Codex adds its own'}`);
    if (answers.where !== 'isolated') p.say(`     Superpowers — ${who(answers.providers)} — set in Settings`);
    if (sources.backup.names.length) p.say(`     Skills from before the harness — in the backup at ${sources.backup.dir}, not installed: ${sources.backup.names.join(', ')}`);
    const reply = await p.ask('Number to open, Enter = continue: ');
    if (reply === '') return;
    if (!/^\d+$/.test(reply) || reply < 1 || reply > open.length) { p.say(`Type ${open.length === 1 ? '1' : 'a number from 1 to ' + open.length}, or press Enter.`); continue; }
    await open[reply - 1]();
  }
}

module.exports = { skillsStep, who };
