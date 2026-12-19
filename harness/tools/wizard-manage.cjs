'use strict';
// The wizard's first screen when installs already exist: modify, replace or uninstall one, or go on to a new install.
const path = require('node:path');
const { spawnSync } = require('node:child_process');
const { choose } = require('./wizard-ui.cjs');
const A = require('./wizard-answers.cjs');
const E = require('./wizard-existing.cjs');

async function which(p, installs, verb) {
  if (installs.length === 1) return installs[0];
  return installs[await choose(p, { title: `\nWhich install do you want to ${verb}?`, options: installs.map(install => ({ label: E.describe(install) })) })];
}

function runUninstall(plan, realHome, install) {
  const result = spawnSync(process.execPath, [path.join(__dirname, plan.tool + '.cjs'), ...plan.args], { stdio: ['ignore', 'inherit', 'inherit'] });
  if (result.status !== 0) { console.log(`\nUninstall failed (exit code ${result.status ?? result.signal}). Nothing more was run.`); return result.status || 1; }
  console.log('\nUninstall finished (exit code 0).');
  if (!E.same(install.home, realHome)) E.updateCustomHomes(realHome, install.home, false);
  return 0;
}

/** Ask for the word yes. Anything else cancels. */
async function confirm(p, what) {
  const reply = await p.ask(`Type yes to ${what}; anything else cancels: `);
  if (reply !== 'yes') p.say('Cancelled. Nothing was changed.');
  return reply === 'yes';
}

/**
 * Returns { action: 'new' }, { action: 'modify', install }, { action: 'replace', install, plan } or
 * { action: 'exit', code }. A refused uninstall or replace says why and shows the menu again.
 */
async function manage(p, installs, { realHome, dryRun }) {
  p.say('\nExisting installs');
  installs.forEach(install => p.say('  - ' + E.describe(install)));
  for (;;) {
    const pick = await choose(p, { title: '\nWhat do you want to do?', options: [
      { label: 'Change its settings', hint: 'Go through the steps with its current choices filled in, then update it where it is.' },
      { label: 'Reinstall from scratch', hint: 'Remove it, then set up a fresh install starting from the default choices.' },
      { label: 'Uninstall only', hint: 'Remove it and stop. Nothing new is installed.' },
      { label: 'Install somewhere else', hint: 'Leave it as it is and set up another install.' },
      { label: 'Quit', hint: 'Change nothing.' },
    ] });
    if (pick === 3) return { action: 'new' };
    if (pick === 4) { p.say('Nothing was changed.'); return { action: 'exit', code: 0 }; }
    const install = await which(p, installs, ['modify', 'replace', 'uninstall'][pick]);
    if (pick === 0) return { action: 'modify', install };
    const plan = E.uninstallPlan(install);
    if (!plan.ok) { p.say('\n' + plan.reason); continue; }
    if (pick === 1) return { action: 'replace', install, plan };
    p.say('\n' + plan.lines.join('\n'));
    if (dryRun) { p.say('Dry run, not run: ' + A.commandLine(plan.args, plan.tool)); return { action: 'exit', code: 0 }; }
    if (!await confirm(p, 'uninstall')) return { action: 'exit', code: 0 };
    p.say('Running ' + A.commandLine(plan.args, plan.tool) + '\n');
    return { action: 'exit', code: runUninstall(plan, realHome, install) };
  }
}

module.exports = { manage, confirm, runUninstall };
