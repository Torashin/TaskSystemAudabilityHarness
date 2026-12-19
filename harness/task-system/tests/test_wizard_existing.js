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

function copyHarness() {
  const copy = folder('harness');
  fs.cpSync(HARNESS, copy, { recursive: true, filter: from => !/[\\/](\.git|state|generated|installation\.json|validation\.json)$/.test(from) });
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
const OPTIONS = ['--providers', 'claude', '--exclude-skills', 'api-design,clickhouse-io', '--env', 'ECC_HOOK_PROFILE=strict', '--disable-hooks', 'result-capture'];

test('with no install the first screen is the usual Step 1', () => {
  const home = folder('empty-home');
  fs.mkdirSync(home);
  const result = wizard(HARNESS, home, ['', '', '', '', '1']);
  assert.doesNotMatch(result.stdout, /Existing installs/);
  assert.match(result.stdout, /Step 1 of 4\. Where should the harness be installed\?/);
  assert.equal(commandOf(result), 'node tools/install.cjs');
});

test('a saved custom home with an install is listed, and Modify keeps its options', () => {
  const copy = copyHarness(), { home, custom } = customInstall(copy, OPTIONS);
  const result = wizard(copy, home, ['1', '', '', '', '1']);
  assert.match(result.stdout, /Existing installs\n {2}- System-wide in .*custom-home-\d+ \(Claude Code; this harness copy, 2 left-out skills\)/);
  assert.match(result.stdout, /Step 1 of 4\. Location kept/);
  assert.equal(commandOf(result), `node tools/install.cjs --home ${custom} --providers claude --exclude-skills api-design,clickhouse-io --env ECC_HOOK_PROFILE=strict --disable-hooks result-capture`);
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
  assert.doesNotMatch(wizard(copy, home, ['', '', '', '', '1']).stdout, /Existing installs/);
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
  const here = wizard(copy, home, ['1', '', '', '', '1']);
  assert.match(here.stdout, /System-wide in .*system-home-\d+ \(Codex; this harness copy\)/);
  assert.equal(commandOf(here), 'node tools/install.cjs --providers codex --env ECC_TASK_FLOW=standard');
  assert.match(wizard(other, home, ['5']).stdout, /\(Codex; another harness copy, .*harness-\d+\)/);
});

test('an isolated profile is found, Modify keeps its options and Uninstall is refused', () => {
  const copy = copyHarness(), home = folder('isolated-home');
  fs.mkdirSync(home);
  install(copy, home, ['--isolated', '--providers', 'claude']);
  const modify = wizard(copy, home, ['1', '', '', '', '1']);
  assert.match(modify.stdout, /Isolated profile .*coding-harness \(Claude Code; this harness copy\)/);
  assert.equal(commandOf(modify), 'node tools/install.cjs --isolated --providers claude');
  const uninstall = wizard(copy, home, ['3', '2', '5'], []);
  assert.match(uninstall.stdout, /no tool removes an isolated profile/);
  assert.doesNotMatch(uninstall.stdout, /Type yes/);
  assert.ok(fs.existsSync(path.join(home, '.agents', 'coding-harness', '.claude')));
  assert.match(wizard(copy, home, ['2', '5']).stdout, /no tool removes an isolated profile/);
});

test('Replace shows the uninstall before the install in a dry run', () => {
  const copy = copyHarness(), { home, custom } = customInstall(copy, OPTIONS);
  const result = wizard(copy, home, ['2', '', '', '', '', '', '1']);
  assert.ok(result.stdout.indexOf('Command 1:') < result.stdout.indexOf('Command 2:'));
  assert.ok(result.stdout.indexOf('Dry run, not run (uninstall first): node tools/uninstall.cjs') < result.stdout.indexOf('Dry run, not run: node tools/install.cjs'));
  assert.equal(commandOf(result), `node tools/install.cjs --home ${custom}`, 'defaults, not the old options');
});

test('Replace uninstalls first, then installs from defaults', () => {
  const copy = copyHarness(), { home, custom } = customInstall(copy, OPTIONS);
  const result = wizard(copy, home, ['2', '', '', '', '', '', '1', 'yes'], []);
  assert.equal(result.status, 0, result.stdout + result.stderr);
  assert.ok(result.stdout.indexOf('Uninstall finished') < result.stdout.indexOf('Install finished'));
  assert.ok(fs.readdirSync(path.join(custom, '.agents', 'harness-backups')).some(name => name.endsWith('-uninstall')));
  assert.ok(fs.existsSync(path.join(custom, '.codex', 'task-system')), 'defaults install both assistants');
  assert.equal(JSON.parse(fs.readFileSync(path.join(custom, '.agents', 'harness-installation.json'), 'utf8')).excludeSkills.length, 0);
  assert.deepEqual(JSON.parse(fs.readFileSync(path.join(home, '.agents', 'harness-wizard.json'), 'utf8')).customHomes, [custom]);
  const declined = wizard(copy, home, ['2', '', '', '', '', '', '1', 'no'], []);
  assert.match(declined.stdout, /Cancelled/);
  assert.doesNotMatch(declined.stdout, /Uninstall finished/);
});
