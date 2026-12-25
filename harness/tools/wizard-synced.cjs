'use strict';
const { PROVIDERS } = require('./install-options.cjs');
const { parseNumbers, tickHelp, shorten } = require('./wizard-ui.cjs');

/**
 * The synced skills Codex shares: a list to toggle, skipped when there are none or only one assistant is set up.
 * answers.withholdSynced holds the names Codex does not get.
 */
async function syncedStep(p, answers, { skills }) {
  const names = answers.providers.length === PROVIDERS.length ? skills.filter((skill, i) => skills.findIndex(other => other.name === skill.name) === i) : [];
  answers.withholdSynced = answers.withholdSynced.filter(name => names.some(skill => skill.name === name));
  if (!names.length) return;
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

module.exports = { syncedStep };
