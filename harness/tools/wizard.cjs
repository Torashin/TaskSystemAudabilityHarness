'use strict';
// Interactive install wizard: node tools/wizard.cjs [--dry-run] [--answers <file>] [--help]
// It asks, shows a summary, then runs tools/install.cjs with the flags the answers need. It keeps no
// install logic of its own: allowed values and checks come from tools/install-options.cjs.
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { parseArgs } = require('node:util');
const { spawnSync } = require('node:child_process');
const { parseInstallArgs } = require('./install-options.cjs');
const { Quit, createPrompter, choose } = require('./wizard-ui.cjs');
const { loadGroups } = require('./skill-groups.cjs');
const { skillsStep } = require('./wizard-skills.cjs');
const { findSynced, findBuiltins, backupSkills } = require('./synced-skills.cjs');
const { settingsStep, RULES_OFF } = require('./wizard-settings.cjs');
const A = require('./wizard-answers.cjs');
const E = require('./wizard-existing.cjs');
const { manage, confirm, runUninstall } = require('./wizard-manage.cjs');

const root = path.resolve(__dirname, '..');
const USAGE = 'usage: node tools/wizard.cjs [--dry-run] [--answers <file>] [--help]';
const HELP = USAGE + `

Asks where to install, which assistants and skills, and which settings, then runs tools/install.cjs.
  --dry-run         print the install command instead of running it, and save nothing
  --answers <file>  start from the answers in this file (default: <home>/.agents/harness-wizard.json)
  --help            print this text
Answers are saved to <home>/.agents/harness-wizard.json and pre-fill the next run. Every install.cjs flag
stays available for scripts: node tools/install.cjs --help.
`;
const MACHINE_NOTES = '<!-- Notes for this machine only: paths, tools and habits the harness instructions should know about. -->\n';

async function stepWhere(p, answers) {
  const kinds = ['system', 'isolated', 'custom'];
  const pick = await choose(p, {
    title: '\nStep 1 of 4. Where should the harness be installed?',
    options: [
      { label: 'System-wide (your normal ~/.claude and ~/.codex)', hint: 'Every project and chat then uses the harness.' },
      { label: 'Isolated coding profile (~/.agents/coding-harness)', hint: 'Only assistants started with the launchers use it; your normal assistant setup is untouched.' },
      { label: 'A custom home folder', hint: 'Installs into a folder you name as if it were your home; good for a trial.' },
    ],
    def: kinds.indexOf(answers.where),
  });
  const before = answers.where;
  answers.where = kinds[pick];
  // A home folder belongs to a custom install or to the isolated profile that already used it.
  if (answers.where === 'system' || (answers.where === 'isolated' && before !== 'isolated')) answers.home = '';
  if (answers.where !== 'custom') return;
  for (;;) {
    const reply = await p.ask(`Folder to use as the home${answers.home ? ` [${answers.home}]` : ''}: `);
    if (reply || answers.home) { answers.home = path.resolve(reply || answers.home); return; }
    p.say('Type a folder path.');
  }
}

async function stepProviders(p, answers) {
  const sets = [['claude', 'codex'], ['claude'], ['codex']];
  const pick = await choose(p, {
    title: '\nWhich assistants should it set up?',
    options: [
      { label: 'Claude Code and Codex', hint: 'Links the harness into both assistants.' },
      { label: 'Claude Code only', hint: 'Leaves Codex alone.' },
      { label: 'Codex only', hint: 'Leaves Claude Code alone.' },
    ],
    def: Math.max(0, sets.findIndex(set => set.join() === answers.providers.join())),
  });
  answers.providers = sets[pick];
}

const where = answers => ({ system: 'system-wide in ' + os.homedir(), isolated: 'an isolated coding profile in ' + path.join(A.targetHome(answers), '.agents', 'coding-harness'), custom: 'the home folder ' + answers.home }[answers.where]);

/** Skills that are not the harness's own, found for the install's home: claude.ai synced, Codex built-ins, backed-up. */
function sourcesFor(answers) {
  const home = A.targetHome(answers), isolated = answers.where === 'isolated';
  return { synced: findSynced(root, home, isolated), builtins: findBuiltins(root, home, isolated), backup: backupSkills(home) };
}

function summary(p, answers, groups, flags, replacing, sources) {
  const total = groups.sections.flatMap(section => section.skills).length;
  const changed = Object.entries(answers.env).filter(([key, value]) => value !== A.defaultEnv(root)[key]).map(([key, value]) => key + '=' + value);
  p.say('\nStep 4 of 4. Summary');
  p.say('  Install:    ' + where(answers));
  p.say('  Assistants: ' + answers.providers.map(name => name === 'claude' ? 'Claude Code' : 'Codex').join(' and '));
  p.say(`  Skills:     ${total - answers.excluded.length} of ${total}` + (answers.excluded.length ? ` (left out: ${answers.excluded.length})` : ''));
  const harness = total - answers.excluded.length, synced = new Set(sources.synced.skills.map(skill => skill.name)).size;
  const forClaude = answers.providers.includes('claude'), forCodex = answers.providers.includes('codex');
  const shared = synced - answers.withholdSynced.length, builtins = sources.builtins.names.length;
  if (forClaude && synced) p.say(`              claude.ai synced: ${synced}` + (forCodex ? ` (Codex shares ${shared}${answers.withholdSynced.length ? ', withholds ' + answers.withholdSynced.length : ''})` : ''));
  if (forCodex && builtins) p.say(`              Codex built-in: ${builtins}`);
  if (forClaude) p.say(`              Claude Code gets ${harness} harness + ${synced} claude.ai = ${harness + synced}`);
  if (forCodex) p.say(`              Codex gets ${harness} harness + ${forClaude ? shared : 0} claude.ai + ${builtins} built-in = ${harness + (forClaude ? shared : 0) + builtins}`);
  p.say('  Settings:   ' + ([...changed, ...answers.disabledHooks.map(id => id + ' off')].join(', ') || 'all at their defaults'));
  if (answers.providers.includes('claude') && answers.outputStyle === 'none') p.say('  Output style: none');
  if (answers.superpowers && answers.where !== 'isolated') p.say('  Superpowers: ' + answers.superpowers);
  if (answers.machineNotes) p.say('  Machine notes: create ~/.agents/harness-local.md if missing');
  for (const id of RULES_OFF) if (answers.disabledHooks.includes(id)) p.say(`  Warning: ${id} is off, so the task record rules are no longer enforced.`);
  if (replacing) {
    p.say('  Order:      1. uninstall the old install first, 2. install');
    p.say('  Command 1:  ' + A.commandLine(replacing.plan.args, replacing.plan.tool));
    p.say('  Command 2:  ' + A.commandLine(flags));
    p.say('\n' + replacing.plan.lines.join('\n'));
  } else p.say('  Command:    ' + A.commandLine(flags));
}

function install(flags, answers) {
  const result = spawnSync(process.execPath, [path.join(__dirname, 'install.cjs'), ...flags], { stdio: ['ignore', 'inherit', 'inherit'] });
  if (result.status !== 0) { console.log(`\nInstall failed (exit code ${result.status ?? result.signal}). Fix the problem above and run the wizard again; your answers are saved.`); return result.status || 1; }
  console.log('\nInstall finished (exit code 0).');
  if (answers.machineNotes) {
    const notes = path.join(A.targetHome(answers), '.agents', 'harness-local.md');
    if (fs.existsSync(notes)) console.log('Kept the existing ' + notes);
    else { fs.mkdirSync(path.dirname(notes), { recursive: true }); fs.writeFileSync(notes, MACHINE_NOTES); console.log('Created ' + notes); }
  }
  return 0;
}

async function main(argv) {
  let args;
  try { args = parseArgs({ args: argv, options: { 'dry-run': { type: 'boolean' }, answers: { type: 'string' }, help: { type: 'boolean' } }, allowPositionals: false }).values; } catch (error) { console.error(error.message + '\n' + USAGE); return 1; }
  if (args.help) { console.log(HELP); return 0; }
  const file = args.answers ? path.resolve(args.answers) : path.join(os.homedir(), A.ANSWERS_FILE);
  if (args.answers && !fs.existsSync(file)) { console.error('No answers file at ' + file + '\n' + USAGE); return 1; }
  let answers;
  try { answers = A.mergeAnswers(root, A.loadAnswers(root, file)); } catch (error) { console.error(error.message); return 1; }
  const groups = loadGroups(root), p = createPrompter(process.stdin, process.stdout);
  try {
    p.say('Harness install wizard. Type a number and press Enter; Ctrl+C quits without installing.');
    const realHome = os.homedir(), installs = E.findInstalls(root, realHome);
    let kept = null, replacing = null;
    if (installs.length) {
      const choice = await manage(p, installs, { realHome, dryRun: args['dry-run'] });
      if (choice.action === 'exit') return choice.code;
      if (choice.action === 'modify') { answers = E.answersFor(choice.install, root, realHome); kept = choice.install; }
      if (choice.action === 'replace') { answers = { ...A.defaultAnswers(root), ...E.locationOf(choice.install, realHome) }; replacing = choice; }
    }
    for (;;) {
      if (kept) p.say('\nStep 1 of 4. Location kept: ' + E.describe(kept));
      else await stepWhere(p, answers);
      await stepProviders(p, answers);
      p.say('\nStep 2 of 4. Skills');
      const sources = sourcesFor(answers);
      await skillsStep(p, answers, groups, sources);
      p.say('\nStep 3 of 4. Settings');
      await settingsStep(p, answers, root);
      const flags = A.flagsFor(answers, root, [...new Set(sources.synced.skills.map(skill => skill.name))]);
      try { parseInstallArgs(flags, root); } catch (error) { p.say('These answers do not make a valid install: ' + error.message); continue; }
      summary(p, answers, groups, flags, replacing, sources);
      const pick = await choose(p, { title: '', options: [{ label: 'Install now' }, { label: 'Save answers and exit' }, { label: 'Start again' }, { label: 'Quit without saving' }] });
      if (pick === 2) continue;
      if (pick === 3) { p.say('Nothing was saved or installed.'); return 0; }
      if (pick === 1) { p.say('Saved answers to ' + A.saveAnswers(answers)); return 0; }
      if (args['dry-run']) {
        if (replacing) p.say('Dry run, not run (uninstall first): ' + A.commandLine(replacing.plan.args, replacing.plan.tool));
        p.say('Dry run, not run: ' + A.commandLine(flags));
        return 0;
      }
      if (replacing) {
        if (!await confirm(p, 'uninstall the old install and then install')) return 0;
        p.say('Running ' + A.commandLine(replacing.plan.args, replacing.plan.tool) + '\n');
        const code = runUninstall(replacing.plan, realHome, replacing.install);
        if (code) return code;
      }
      p.say('Saved answers to ' + A.saveAnswers(answers) + '\nRunning ' + A.commandLine(flags) + '\n');
      p.close();
      const code = install(flags, answers);
      if (code === 0 && !E.same(A.targetHome(answers), realHome)) E.updateCustomHomes(realHome, A.targetHome(answers), true);
      return code;
    }
  } catch (error) {
    if (!(error instanceof Quit)) throw error;
    console.log('\nStopped. Nothing was installed.');
    return 0;
  } finally { p.close(); }
}

main(process.argv.slice(2)).then(code => { process.exitCode = code; }, error => { console.error(error.message); process.exitCode = 1; });
