'use strict';
// The two shortcuts before the section list in the harness-skills step: a starting set and a language picker.
// Both edit the same `selected` set that the section screens use, so fine-tuning afterwards just works.
const { choose, parseNumbers, tickHelp } = require('./wizard-ui.cjs');

const total = (p, selected, all) => p.say(`\nHarness skills: ${all.filter(name => selected.has(name)).length} of ${all.length} will be installed.`);

/** "Start from" screen. Picking a set replaces the selection; Enter keeps the current one. */
async function startFrom(p, selected, all, groups) {
  total(p, selected, all);
  const kept = all.filter(name => selected.has(name)).length;
  const options = groups.sets.map(set => ({ label: `${set.name} (${set.skills.length} of ${all.length})`, hint: set.hint }));
  options.push({ label: `Keep my current choice (${kept} of ${all.length})` });
  const picked = await choose(p, { title: 'Start from', options, def: options.length - 1 });
  if (picked === groups.sets.length) return;
  selected.clear();
  groups.sets[picked].skills.forEach(name => selected.add(name));
}

/** Language screen: numbers toggle whole languages, a all, n none, Enter next. */
async function languagePicker(p, selected, all, groups) {
  const { languages } = groups;
  for (;;) {
    total(p, selected, all);
    p.say('Languages and frameworks you use. Languages left off drop their patterns, tests and slash commands.');
    languages.forEach((language, i) => {
      const count = language.skills.filter(name => selected.has(name)).length;
      p.say(`${String(i + 1).padStart(3)}. [${count === language.skills.length ? 'x' : count ? '~' : ' '}] ${language.name} (${count}/${language.skills.length})`);
    });
    p.say('[x] all installed, [~] some, [ ] none.');
    tickHelp(p);
    const reply = (await p.ask('Your choice: ')).toLowerCase();
    if (reply === '') return;
    if (reply === 'a') { languages.forEach(language => language.skills.forEach(name => selected.add(name))); continue; }
    if (reply === 'n') { languages.forEach(language => language.skills.forEach(name => selected.delete(name))); continue; }
    let numbers;
    try { numbers = parseNumbers(reply, languages.length); } catch (error) { p.say(error.message); continue; }
    for (const number of numbers) {
      const { skills } = languages[number - 1];
      if (skills.every(name => selected.has(name))) skills.forEach(name => selected.delete(name));
      else skills.forEach(name => selected.add(name));
    }
  }
}

module.exports = { startFrom, languagePicker };
