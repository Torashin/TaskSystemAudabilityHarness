'use strict';
// tools/wizard.cjs: scripted answers on stdin, --dry-run printing the install command, and one real install
// into a scratch home.
// Every run gets HOME and USERPROFILE pointing at scratch, so the owner's real home is never read or written.
// Run: node --test task-system/tests/test_wizard.js
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { spawnSync } = require('node:child_process');
const DIR = fs.mkdtempSync(path.join(os.tmpdir(), 'harness-wizard-'));
test.after(() => fs.rmSync(DIR, { recursive: true, force: true }));
// A copy without synced skills, which would add a screen on the owner's machine only.
const HARNESS = path.join(DIR, 'harness');
fs.cpSync(path.resolve(__dirname, '..', '..'), HARNESS, { recursive: true, filter: from => !/[\\/](\.git|state|generated|installation\.json|validation\.json|synced|\.trash)$/.test(from) });
const SAFE_HOME = path.join(DIR, 'safe-home');
fs.mkdirSync(SAFE_HOME);

function wizard(lines, args = []) {
  const result = spawnSync(process.execPath, [path.join(HARNESS, 'tools', 'wizard.cjs'), ...args],
    { input: lines.join('\n') + '\n', env: { ...process.env, HOME: SAFE_HOME, USERPROFILE: SAFE_HOME }, encoding: 'utf8', windowsHide: true, timeout: 300000 });
  return { ...result, command: (/^Dry run, not run: (.*)$/m.exec(result.stdout) || [])[1] };
}
const DEFAULTS = ['', '', '']; // Where, assistants and settings: Enter keeps each default.
const INSTALL_NOW = '1';

test('--help prints the usage and the flags', () => {
  const result = wizard([], ['--help']);
  assert.equal(result.status, 0);
  for (const flag of ['--dry-run', '--answers', '--help']) assert.ok(result.stdout.includes(flag), flag);
});

test('all defaults need no flags and the screens read as steps', () => {
  const result = wizard([...DEFAULTS, INSTALL_NOW], ['--dry-run']);
  assert.equal(result.status, 0, result.stderr);
  assert.equal(result.command, 'node tools/install.cjs');
  assert.match(result.stdout, /Step 1 of 3\. Where should the harness be installed\?/);
  assert.match(result.stdout, /Step 2 of 3\. Settings[^]*Step 3 of 3\. Summary/);
  assert.match(result.stdout, /Settings: {3}all at their defaults/);
  assert.equal(fs.existsSync(path.join(SAFE_HOME, '.agents')), false, 'a dry run saves nothing');
});

test('isolated profile for Claude Code only', () => {
  const result = wizard(['2', '2', '', INSTALL_NOW], ['--dry-run']);
  assert.equal(result.command, 'node tools/install.cjs --isolated --providers claude');
});

test('a custom home becomes --home', () => {
  const folder = path.join(DIR, 'trial home');
  const result = wizard(['3', folder, '3', '', INSTALL_NOW], ['--dry-run']);
  assert.equal(result.command, `node tools/install.cjs --home ${JSON.stringify(folder)} --providers codex`);
});

test('settings change values and switch hooks off with a warning', () => {
  const result = wizard(['', '', '1', '3', '3', '900', '5', '', INSTALL_NOW], ['--dry-run']);
  assert.equal(result.command, 'node tools/install.cjs' + ' --env ECC_HOOK_PROFILE=strict --env ECC_FILE_SIZE_LIMIT=900 --disable-hooks task-gate');
  assert.match(result.stdout, /Warning: with task-gate off, the task record rules are no longer enforced\./);
  assert.match(result.stdout, / {2}1\. \* Hook profile \(ECC_HOOK_PROFILE\): strict/);
  assert.match(result.stdout, /Hook file-size-gate: on/);
});

test('input that is not on the menu asks again with a hint', () => {
  const lines = ['9', 'x', '1', '', 'zz', '3', 'abc', '0', '900', 'q', '', INSTALL_NOW];
  const result = wizard(lines, ['--dry-run']);
  assert.match(result.stdout, /Type a number from 1-3, or press Enter for 1\./);
  assert.match(result.stdout, /Type a number from 1 to \d+, or press Enter\./);
  assert.match(result.stdout, /ECC_FILE_SIZE_LIMIT must be a positive integer, not "abc"/);
  assert.match(result.stdout, /ECC_FILE_SIZE_LIMIT must be a positive integer, not "0"/);
  assert.equal(result.command, 'node tools/install.cjs' + ' --env ECC_FILE_SIZE_LIMIT=900');
});

test('a missing Superpowers folder is refused', () => {
  const result = wizard(['', '', '14', path.join(DIR, 'nowhere'), '', '', INSTALL_NOW], ['--dry-run']);
  assert.match(result.stdout, /That folder does not exist/);
  assert.equal(result.command, 'node tools/install.cjs');
});

test('end of input stops cleanly and installs nothing', () => {
  const result = wizard(['2', '1'], ['--dry-run']);
  assert.equal(result.status, 0);
  assert.match(result.stdout, /Nothing was installed/);
  assert.equal(result.command, undefined);
});

test('quit without saving leaves no answers file', () => {
  const result = wizard([...DEFAULTS, '4']);
  assert.equal(result.status, 0);
  assert.equal(fs.existsSync(path.join(SAFE_HOME, '.agents', 'harness-wizard.json')), false);
});

test('--answers pre-fills the questions', () => {
  const file = path.join(DIR, 'answers.json');
  fs.writeFileSync(file, JSON.stringify({ providers: ['codex'], excluded: ['api-design'], env: { ECC_TASK_FLOW: 'standard', ECC_FILE_SIZE_LIMIT: '0' }, disabledHooks: ['result-capture'] }));
  const result = wizard([...DEFAULTS, INSTALL_NOW], ['--dry-run', '--answers', file]);
  assert.equal(result.command, 'node tools/install.cjs --providers codex --env ECC_TASK_FLOW=standard --disable-hooks result-capture');
  assert.equal(wizard([], ['--answers', path.join(DIR, 'missing.json')]).status, 1);
});

test('a real install into a scratch home saves the answers and applies the choices', () => {
  const home = path.join(DIR, 'real-home');
  // Custom home, Claude only, strict profile, create the machine-notes file, fill in About you, install.
  const result = wizard(['3', home, '2', '1', '3', '15', '2', '16', 'Sam, an engineer', 'Pumps and controls', '', '', INSTALL_NOW]);
  assert.equal(result.status, 0, result.stdout + result.stderr);
  assert.match(result.stdout, /Install finished \(exit code 0\)/);
  const saved = JSON.parse(fs.readFileSync(path.join(home, '.agents', 'harness-wizard.json'), 'utf8'));
  assert.deepEqual([saved.where, saved.providers, saved.env.ECC_HOOK_PROFILE], ['custom', ['claude'], 'strict']);
  const settings = JSON.parse(fs.readFileSync(path.join(home, '.claude', 'settings.json'), 'utf8'));
  assert.equal(settings.env.ECC_HOOK_PROFILE, 'strict');
  assert.ok(fs.existsSync(path.join(home, '.claude', 'skills', 'experiment-queue')));
  assert.equal(fs.existsSync(path.join(home, '.codex')), false);
  assert.match(fs.readFileSync(path.join(home, '.agents', 'harness-local.md'), 'utf8'), /^<!--/);
  const about = path.join(home, '.agents', 'about-me.md');
  assert.equal(fs.readFileSync(about, 'utf8'), '## Who I am\n\nSam, an engineer\n\n## What I do\n\nPumps and controls\n');
  assert.match(fs.readFileSync(path.join(home, '.claude', 'CLAUDE.md'), 'utf8'), /# About the person you work for[\s\S]*Pumps and controls/);
  fs.writeFileSync(about, 'my own words\n');
  // The next run starts from the saved answers, and an existing notes file is not overwritten.
  fs.writeFileSync(path.join(home, '.agents', 'harness-local.md'), 'mine\n');
  const answers = path.join(home, '.agents', 'harness-wizard.json');
  // The install above is now found and listed first (the real home remembers the custom home); 4 skips to a new install.
  const preview = wizard(['4', '', ...DEFAULTS, '2'], ['--dry-run', '--answers', answers]);
  assert.match(preview.stdout, /Command: {4}node tools\/install\.cjs --home .* --providers claude --env ECC_HOOK_PROFILE=strict/);
  assert.match(wizard(['4', '', ...DEFAULTS, INSTALL_NOW], ['--answers', answers]).stdout, /Kept the existing/);
  assert.equal(fs.readFileSync(path.join(home, '.agents', 'harness-local.md'), 'utf8'), 'mine\n');
  assert.equal(fs.readFileSync(about, 'utf8'), 'my own words\n');
});
