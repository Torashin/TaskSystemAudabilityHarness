'use strict';
// tools/wizard.cjs when installs already exist: the "Existing installs" screen, Modify, Replace and
// Uninstall. Real installs go into scratch homes from a scratch copy of the harness; HOME and USERPROFILE
// always point at scratch, so the owner's real home is never read or written.
// Run: node --test task-system/tests/test_wizard_existing.js
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { spawnSync } = require('node:child_process');
const HARNESS = path.resolve(__dirname, '..', '..');
const DIR = fs.mkdtempSync(path.join(os.tmpdir(), 'harness-wizard-existing-'));
test.after(() => fs.rmSync(DIR, { recursive: true, force: true }));
let counter = 0;
const folder = name => path.join(DIR, name + '-' + ++counter);

/** A scratch copy without synced skills, which would add a wizard screen on the owner's machine only. */
function copyHarness() {
  const copy = folder('harness');
  fs.cpSync(HARNESS, copy, { recursive: true, filter: from => !/[\\/](\.git|state|generated|installation\.json|validation\.json|synced|\.trash)$/.test(from) });
  return copy;
}
const env = home => ({ ...process.env, HOME: home, USERPROFILE: home });
function run(script, args, { home, input = '' }) {
  return spawnSync(process.execPath, [script, ...args], { input, env: env(home), encoding: 'utf8', windowsHide: true, timeout: 300000 });
}
const install = (copy, home, args) => {
  const result = run(path.join(copy, 'tools', 'install.cjs'), args, { home });
  assert.equal(result.status, 0, result.stdout + result.stderr);
};
const wizard = (copy, home, lines, args = ['--dry-run']) => run(path.join(copy, 'tools', 'wizard.cjs'), args, { home, input: lines.join('\n') + '\n' });
const commandOf = result => (/^Dry run, not run: (.*)$/m.exec(result.stdout) || [])[1];
/** A scratch real home that remembers one custom home, and the custom home with an install in it. */
function customInstall(copy, args = []) {
  const home = folder('real-home'), custom = folder('custom-home');
  fs.mkdirSync(path.join(custom, '.claude'), { recursive: true });
  fs.writeFileSync(path.join(custom, '.claude', 'settings.json'), '{"own":"kept"}\n');
  fs.mkdirSync(path.join(home, '.agents'), { recursive: true });
  fs.writeFileSync(path.join(home, '.agents', 'harness-wizard.json'), JSON.stringify({ customHomes: [custom] }));
  install(copy, home, ['--home', custom, ...args]);
  return { home, custom };
}
const OPTIONS = ['--providers', 'claude', '--env', 'ECC_HOOK_PROFILE=strict', '--disable-hooks', 'result-capture'];

test('with no install the first screen is the usual Step 1', () => {
  const home = folder('empty-home');
  fs.mkdirSync(home);
  const result = wizard(copyHarness(), home, ['', '', '', '1']);
  assert.doesNotMatch(result.stdout, /Existing installs/);
  assert.match(result.stdout, /Step 1 of 3\. Where should the harness be installed\?/);
  assert.equal(commandOf(result), 'node tools/install.cjs');
});

test('a saved custom home with an install is listed, and Modify keeps its options', () => {
  const copy = copyHarness(), { home, custom } = customInstall(copy, OPTIONS);
  const result = wizard(copy, home, ['1', '', '', '1']);
  assert.match(result.stdout, /Existing installs\n {2}- System-wide in .*custom-home-\d+ \(Claude Code; this harness copy\)/);
  assert.match(result.stdout, /Step 1 of 3\. Location kept/);
  assert.equal(commandOf(result), `node tools/install.cjs --home ${custom} --providers claude --env ECC_HOOK_PROFILE=strict --disable-hooks result-capture`);
});

test('Uninstall asks for yes, cancels on anything else, then restores the home', () => {
  const copy = copyHarness(), { home, custom } = customInstall(copy, OPTIONS);
  const record = path.join(custom, '.agents', 'harness-installation.json');
  const summary = wizard(copy, home, ['3']);
  assert.match(summary.stdout, /Removes: .*\.claude/);
  assert.match(summary.stdout, /Restores: what the install replaced, from .*harness-backups/);
  assert.match(summary.stdout, /Deletes: {2}only the install record/);
  assert.match(commandOf(summary), /^node tools\/uninstall\.cjs .*harness-installation\.json$/);
  assert.ok(fs.existsSync(record), 'a dry run changes nothing');

  const cancelled = wizard(copy, home, ['3', 'no'], []);
  assert.match(cancelled.stdout, /Cancelled\. Nothing was changed\./);
  assert.ok(fs.existsSync(record) && fs.existsSync(path.join(custom, '.claude', 'task-system')));

  const done = wizard(copy, home, ['3', 'yes'], []);
  assert.equal(done.status, 0, done.stdout + done.stderr);
  assert.match(done.stdout, /Uninstall finished \(exit code 0\)/);
  assert.equal(fs.existsSync(record), false);
  assert.equal(fs.existsSync(path.join(custom, '.claude', 'task-system')), false);
  assert.equal(fs.readFileSync(path.join(custom, '.claude', 'settings.json'), 'utf8'), '{"own":"kept"}\n');
  assert.equal(JSON.parse(fs.readFileSync(path.join(home, '.agents', 'harness-wizard.json'), 'utf8')).customHomes, undefined);
  assert.doesNotMatch(wizard(copy, home, ['', '', '', '1']).stdout, /Existing installs/);
});

test('Uninstall is refused when the record names a missing backup', () => {
  const copy = copyHarness(), { home, custom } = customInstall(copy);
  const record = path.join(custom, '.agents', 'harness-installation.json');
  fs.rmSync(JSON.parse(fs.readFileSync(record, 'utf8')).restore, { recursive: true, force: true });
  const result = wizard(copy, home, ['3', '2', '5'], []);
  assert.match(result.stdout, /names a backup that is missing/);
  assert.doesNotMatch(result.stdout, /Type yes/);
  assert.ok(fs.existsSync(record) && fs.existsSync(path.join(custom, '.claude', 'task-system')));
});

test('a system-wide install of the real home is found, and another copy of the harness is named', () => {
  const copy = copyHarness(), other = copyHarness(), home = folder('system-home');
  fs.mkdirSync(home);
  install(copy, home, ['--providers', 'codex', '--env', 'ECC_TASK_FLOW=standard']);
  const here = wizard(copy, home, ['1', '', '', '1']);
  assert.match(here.stdout, /System-wide in .*system-home-\d+ \(Codex; this harness copy\)/);
  assert.equal(commandOf(here), 'node tools/install.cjs --providers codex --env ECC_TASK_FLOW=standard');
  assert.match(wizard(other, home, ['5']).stdout, /\(Codex; another harness copy, .*harness-\d+\)/);
});

/** A profile install in a scratch home, with the IDE registrations coding-profile.cjs makes and one entry that is not ours. */
function isolatedInstall(copy, home, args = ['--providers', 'claude']) {
  fs.mkdirSync(home, { recursive: true });
  install(copy, home, ['--isolated', ...args, ...(path.basename(home).startsWith('custom') ? ['--home', home] : [])]);
  const profile = path.join(home, '.agents', 'coding-harness'), acp = path.join(home, '.jetbrains', 'acp.json');
  const entry = (variable, sub) => ({ command: 'node', args: [path.join(profile, 'acp', sub)], env: { [variable]: path.join(profile, sub === 'c' ? '.codex' : '.claude') } });
  const config = { agent_servers: { 'Codex (Harness)': entry('CODEX_HOME', 'c'), 'Claude Code (Harness)': entry('CLAUDE_CONFIG_DIR', 'k'), Other: { command: 'other', env: { CODEX_HOME: path.join(home, '.codex') } } }, other_setting: true };
  fs.mkdirSync(path.dirname(acp), { recursive: true });
  fs.writeFileSync(acp, JSON.stringify(config, null, 4));
  fs.mkdirSync(path.join(profile, '.claude', 'projects'), { recursive: true });
  fs.writeFileSync(path.join(profile, '.claude', 'projects', 'session.jsonl'), 'mine');
  return { profile, acp, original: fs.readFileSync(acp, 'utf8') };
}

test('an isolated profile is found and Modify keeps its options', () => {
  const copy = copyHarness(), home = folder('isolated-home');
  isolatedInstall(copy, home);
  const modify = wizard(copy, home, ['1', '', '', '1']);
  assert.match(modify.stdout, /Isolated profile .*coding-harness \(Claude Code; this harness copy\)/);
  assert.equal(commandOf(modify), 'node tools/install.cjs --isolated --providers claude');
});

test('uninstall-profile moves the whole profile aside and removes only its own registrations', () => {
  const copy = copyHarness(), home = folder('tool-home'), { profile, acp, original } = isolatedInstall(copy, home);
  const result = run(path.join(copy, 'tools', 'uninstall-profile.cjs'), [home], { home });
  assert.equal(result.status, 0, result.stderr);
  const summary = JSON.parse(result.stdout);
  assert.deepEqual(summary.removedEntries.map(item => item.name).sort(), ['Claude Code (Harness)', 'Codex (Harness)']);
  assert.equal(fs.existsSync(profile), false);
  assert.equal(fs.readFileSync(path.join(summary.movedTo, '.claude', 'projects', 'session.jsonl'), 'utf8'), 'mine');
  assert.equal(fs.readFileSync(path.join(summary.backup, 'acp.json'), 'utf8'), original);
  const left = JSON.parse(fs.readFileSync(acp, 'utf8'));
  assert.deepEqual(Object.keys(left.agent_servers), ['Other']);
  assert.equal(left.other_setting, true);
  assert.match(path.basename(summary.backup), /-coding-harness$/);
  const again = run(path.join(copy, 'tools', 'uninstall-profile.cjs'), [home], { home });
  assert.equal(again.status, 1);
  assert.match(again.stderr, /No isolated profile at .*nothing to undo/);
});

test('uninstall-profile puts the registration file back when the folder cannot move', () => {
  const copy = copyHarness(), home = folder('locked-home'), { profile, acp, original } = isolatedInstall(copy, home);
  const { uninstallProfile } = require(path.join(copy, 'tools', 'uninstall-profile.cjs'));
  const rename = fs.renameSync;
  fs.renameSync = () => { throw new Error('EBUSY: resource busy or locked'); };
  try { assert.throws(() => uninstallProfile(home), /could not be moved \(EBUSY.*nothing was changed/); } finally { fs.renameSync = rename; }
  assert.equal(fs.readFileSync(acp, 'utf8'), original);
  assert.ok(fs.existsSync(path.join(profile, '.claude')));
  assert.deepEqual(fs.readdirSync(path.join(home, '.agents', 'harness-backups')), []);
});

test('the wizard uninstalls an isolated profile after yes and shows what it does first', () => {
  const copy = copyHarness(), home = folder('wizard-isolated'), { profile, acp } = isolatedInstall(copy, home);
  const summary = wizard(copy, home, ['3']);
  assert.match(summary.stdout, /Moves: .*whole profile folder.*-coding-harness/);
  assert.match(summary.stdout, /Removes: {2}2 IDE\/assistant entries that point at it/);
  assert.match(summary.stdout, /Deletes: {2}nothing\. To restore, move the folder back/);
  assert.match(summary.stdout, /Warning: {2}close running sessions/);
  assert.match(commandOf(summary), /^node tools\/uninstall-profile\.cjs /);
  assert.ok(fs.existsSync(profile));
  assert.match(wizard(copy, home, ['3', 'no'], []).stdout, /Cancelled/);
  assert.ok(fs.existsSync(profile));
  const done = wizard(copy, home, ['3', 'yes'], []);
  assert.equal(done.status, 0, done.stdout + done.stderr);
  assert.match(done.stdout, /Uninstall finished \(exit code 0\)/);
  assert.equal(fs.existsSync(profile), false);
  assert.deepEqual(Object.keys(JSON.parse(fs.readFileSync(acp, 'utf8')).agent_servers), ['Other']);
});

test('Replace of an isolated profile uninstalls it, then installs a fresh one', () => {
  const copy = copyHarness(), home = folder('replace-isolated'), { profile } = isolatedInstall(copy, home);
  const dry = wizard(copy, home, ['2', '', '', '', '1']);
  assert.ok(dry.stdout.indexOf('Command 1:  node tools/uninstall-profile.cjs') < dry.stdout.indexOf('Command 2:  node tools/install.cjs --isolated'));
  assert.equal(commandOf(dry), 'node tools/install.cjs --isolated');
  assert.ok(fs.existsSync(profile));
  const result = wizard(copy, home, ['2', '', '', '', '1', 'yes'], []);
  assert.equal(result.status, 0, result.stdout + result.stderr);
  assert.ok(result.stdout.indexOf('Uninstall finished') < result.stdout.indexOf('Install finished'));
  assert.ok(fs.readdirSync(path.join(home, '.agents', 'harness-backups')).some(name => name.endsWith('-coding-harness')));
  assert.equal(fs.existsSync(path.join(profile, '.claude', 'projects')), false, 'the new profile starts clean');
  assert.ok(fs.existsSync(path.join(profile, '.codex', 'task-system')), 'defaults install both assistants');
});

test('Replace still installs when a withheld claude.ai skill left with the old profile, and no output style is remembered', () => {
  const copy = copyHarness(), home = folder('replace-withheld'), { profile } = isolatedInstall(copy, home), synced = path.join(profile, 'harness-skill-catalog', 'claude', 'synced', 'bucket', 's1');
  fs.mkdirSync(synced, { recursive: true }); fs.writeFileSync(path.join(synced, 'SKILL.md'), '---\nname: s1\ndescription: One\n---\n');
  const result = wizard(copy, home, ['2', '', '', 'n', '', '', '1', 'yes'], []);
  assert.match(result.stdout, /Command 2: .*--codex-withhold-synced/); assert.equal(result.status, 0, result.stdout + result.stderr); assert.match(result.stdout, /Install finished/);
  install(copy, home, ['--isolated', '--output-style', 'none']);
  assert.match(commandOf(wizard(copy, home, ['1', '', '', '1'])), /--output-style none/);
});

test('an isolated profile in a saved custom home is found and kept by Modify', () => {
  const copy = copyHarness(), home = folder('real-home'), custom = folder('custom-isolated');
  isolatedInstall(copy, custom);
  fs.mkdirSync(path.join(home, '.agents'), { recursive: true });
  fs.writeFileSync(path.join(home, '.agents', 'harness-wizard.json'), JSON.stringify({ customHomes: [custom] }));
  const result = wizard(copy, home, ['1', '', '', '1']);
  assert.match(result.stdout, /Isolated profile .*custom-isolated-\d+.*coding-harness/);
  assert.equal(commandOf(result), `node tools/install.cjs --isolated --home ${custom} --providers claude`);
});

test('Replace shows the uninstall before the install in a dry run', () => {
  const copy = copyHarness(), { home, custom } = customInstall(copy, OPTIONS);
  const result = wizard(copy, home, ['2', '', '', '', '', '1']);
  assert.ok(result.stdout.indexOf('Command 1:') < result.stdout.indexOf('Command 2:'));
  assert.ok(result.stdout.indexOf('Dry run, not run (uninstall first): node tools/uninstall.cjs') < result.stdout.indexOf('Dry run, not run: node tools/install.cjs'));
  assert.equal(commandOf(result), `node tools/install.cjs --home ${custom}`, 'defaults, not the old options');
});

test('Replace uninstalls first, then installs from defaults', () => {
  const copy = copyHarness(), { home, custom } = customInstall(copy, OPTIONS);
  const result = wizard(copy, home, ['2', '', '', '', '', '1', 'yes'], []);
  assert.equal(result.status, 0, result.stdout + result.stderr);
  assert.ok(result.stdout.indexOf('Uninstall finished') < result.stdout.indexOf('Install finished'));
  assert.ok(fs.readdirSync(path.join(custom, '.agents', 'harness-backups')).some(name => name.endsWith('-uninstall')));
  assert.ok(fs.existsSync(path.join(custom, '.codex', 'task-system')), 'defaults install both assistants');
  assert.deepEqual(JSON.parse(fs.readFileSync(path.join(home, '.agents', 'harness-wizard.json'), 'utf8')).customHomes, [custom]);
  const declined = wizard(copy, home, ['2', '', '', '', '', '1', 'no'], []);
  assert.match(declined.stdout, /Cancelled/);
  assert.doesNotMatch(declined.stdout, /Uninstall finished/);
});
