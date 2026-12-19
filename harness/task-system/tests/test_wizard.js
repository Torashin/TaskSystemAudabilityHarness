'use strict';
// tools/wizard.cjs: scripted answers on stdin, --dry-run printing the install command, one real install
// into a scratch home, and the check that every skill folder belongs to exactly one section.
// Every run gets HOME and USERPROFILE pointing at scratch, so the owner's real home is never read or written.
// Run: node --test task-system/tests/test_wizard.js
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { spawnSync } = require('node:child_process');
const HARNESS = path.resolve(__dirname, '..', '..');
const DIR = fs.mkdtempSync(path.join(os.tmpdir(), 'harness-wizard-'));
test.after(() => fs.rmSync(DIR, { recursive: true, force: true }));
const SAFE_HOME = path.join(DIR, 'safe-home');
fs.mkdirSync(SAFE_HOME);
const groups = JSON.parse(fs.readFileSync(path.join(HARNESS, 'core', 'skill-groups.json'), 'utf8')).sections;
const section = name => groups.find(item => item.name === name).skills;

function wizard(lines, args = [], { harness = HARNESS, home = SAFE_HOME } = {}) {
  const result = spawnSync(process.execPath, [path.join(harness, 'tools', 'wizard.cjs'), ...args],
    { input: lines.join('\n') + '\n', env: { ...process.env, HOME: home, USERPROFILE: home }, encoding: 'utf8', windowsHide: true, timeout: 300000 });
  return { ...result, command: (/^Dry run, not run: (.*)$/m.exec(result.stdout) || [])[1] };
}
const DEFAULTS = ['', '', '', '']; // Where, assistants, skills and settings: Enter keeps each default.
const INSTALL_NOW = '1';

test('--help prints the usage and the flags', () => {
  const result = wizard([], ['--help']);
  assert.equal(result.status, 0);
  for (const flag of ['--dry-run', '--answers', '--help']) assert.ok(result.stdout.includes(flag), flag);
});

test('all defaults make a bare install command and first screens read as steps', () => {
  const result = wizard(['', '', '1', '', '', '', INSTALL_NOW], ['--dry-run']);
  assert.equal(result.status, 0, result.stderr);
  assert.equal(result.command, 'node tools/install.cjs');
  assert.match(result.stdout, /Step 1 of 4\. Where should the harness be installed\?/);
  assert.match(result.stdout, /1\. \[x\] Language and framework patterns \(\d+\/\d+\)/);
  assert.match(result.stdout, /Settings: {3}all at their defaults/);
  assert.equal(fs.existsSync(path.join(SAFE_HOME, '.agents')), false, 'a dry run saves nothing');
});

test('isolated profile for Claude Code only', () => {
  const result = wizard(['2', '2', '', '', INSTALL_NOW], ['--dry-run']);
  assert.equal(result.command, 'node tools/install.cjs --isolated --providers claude');
});

test('a custom home becomes --home', () => {
  const folder = path.join(DIR, 'trial home');
  const result = wizard(['3', folder, '3', '', '', INSTALL_NOW], ['--dry-run']);
  assert.equal(result.command, `node tools/install.cjs --home ${JSON.stringify(folder)} --providers codex`);
});

test('a section and a single skill can be left out', () => {
  const data = groups.findIndex(item => item.name === 'Data and infrastructure') + 1;
  const language = groups.findIndex(item => item.name === 'Language and framework patterns') + 1;
  const result = wizard(['', '', '1', String(data), 'n', '', String(language), '1', '', '', '', '', INSTALL_NOW], ['--dry-run']);
  const left = [...section('Data and infrastructure'), section('Language and framework patterns')[0]].sort();
  assert.equal(result.command, 'node tools/install.cjs --exclude-skills ' + left.join(','));
  assert.match(result.stdout, new RegExp(`Skills: {5}${239 - left.length} of 239 \\(left out: ${left.length}\\)`));
});

test('the slash-command section is one switch', () => {
  const commands = groups.length + 1;
  const result = wizard(['', '', '1', String(commands), 'n', '', '', '', '', INSTALL_NOW], ['--dry-run']);
  const listed = result.command.split('--exclude-skills ')[1].split(',');
  assert.equal(listed.length, 83);
  assert.ok(listed.every(name => name.startsWith('source-command-')));
});

test('experiment-queue stays installed however it is toggled', () => {
  const workflow = groups.findIndex(item => item.name === 'Agent and workflow tooling') + 1;
  const place = section('Agent and workflow tooling').indexOf('experiment-queue') + 1;
  const result = wizard(['', '', '1', String(workflow), String(place), 'n', '', 'n', '', '', '', INSTALL_NOW], ['--dry-run']);
  assert.match(result.stdout, new RegExp(`${place}\\. \\[locked\\] experiment-queue`));
  assert.match(result.stdout, /experiment-queue is locked/);
  assert.ok(!result.command.includes('experiment-queue'), result.command);
  assert.ok(result.command.includes('--exclude-skills'));
});

test('settings change values and switch hooks off with a warning', () => {
  const result = wizard(['', '', '', '1', '3', '3', '900', '5', '', INSTALL_NOW], ['--dry-run']);
  assert.equal(result.command, 'node tools/install.cjs --env ECC_HOOK_PROFILE=strict --env ECC_FILE_SIZE_LIMIT=900 --disable-hooks task-gate');
  assert.match(result.stdout, /Warning: with task-gate off, the task record rules are no longer enforced\./);
  assert.match(result.stdout, / {2}1\. \* Hook profile \(ECC_HOOK_PROFILE\): strict/);
  assert.match(result.stdout, /Hook file-size-gate: on/);
});

test('input that is not on the menu asks again with a hint', () => {
  const lines = ['9', 'x', '1', '', '1', '7', 'a-b', '', 'zz', '', '', '3', 'abc', '0', '900', 'q', '', INSTALL_NOW];
  const result = wizard(lines, ['--dry-run']);
  assert.match(result.stdout, /Type a number from 1-3, or press Enter for 1\./);
  assert.match(result.stdout, /Type numbers from 1 to 13 separated by spaces or commas/);
  assert.match(result.stdout, /Type a section number from 1 to 10/);
  assert.match(result.stdout, /Type a number from 1 to \d+, or press Enter\./);
  assert.match(result.stdout, /ECC_FILE_SIZE_LIMIT must be a positive integer, not "abc"/);
  assert.match(result.stdout, /ECC_FILE_SIZE_LIMIT must be a positive integer, not "0"/);
  assert.equal(result.command, 'node tools/install.cjs --env ECC_FILE_SIZE_LIMIT=900');
});

test('a missing Superpowers folder is refused', () => {
  const result = wizard(['', '', '', '14', path.join(DIR, 'nowhere'), '', '', INSTALL_NOW], ['--dry-run']);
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
  fs.writeFileSync(file, JSON.stringify({ providers: ['codex'], excluded: ['api-design', 'no-such-skill'], env: { ECC_TASK_FLOW: 'standard', ECC_FILE_SIZE_LIMIT: '0' }, disabledHooks: ['result-capture'] }));
  const result = wizard([...DEFAULTS, INSTALL_NOW], ['--dry-run', '--answers', file]);
  assert.equal(result.command, 'node tools/install.cjs --providers codex --exclude-skills api-design --env ECC_TASK_FLOW=standard --disable-hooks result-capture');
  assert.equal(wizard([], ['--answers', path.join(DIR, 'missing.json')]).status, 1);
});

test('a real install into a scratch home saves the answers and applies the choices', () => {
  const copy = path.join(DIR, 'harness'), home = path.join(DIR, 'real-home');
  fs.cpSync(HARNESS, copy, { recursive: true, filter: from => !/[\\/](\.git|state|generated|installation\.json|validation\.json)$/.test(from) });
  const data = groups.findIndex(item => item.name === 'Data and infrastructure') + 1;
  // Custom home, Claude only, drop the data section, strict profile, create the machine-notes file, install.
  const result = wizard(['3', home, '2', '1', String(data), 'n', '', '', '', '1', '3', '15', '2', '', INSTALL_NOW], [], { harness: copy });
  assert.equal(result.status, 0, result.stdout + result.stderr);
  assert.match(result.stdout, /Install finished \(exit code 0\)/);
  const saved = JSON.parse(fs.readFileSync(path.join(home, '.agents', 'harness-wizard.json'), 'utf8'));
  assert.deepEqual([saved.where, saved.providers, saved.env.ECC_HOOK_PROFILE, saved.excluded.length], ['custom', ['claude'], 'strict', 7]);
  const settings = JSON.parse(fs.readFileSync(path.join(home, '.claude', 'settings.json'), 'utf8'));
  assert.equal(settings.env.ECC_HOOK_PROFILE, 'strict');
  assert.ok(fs.existsSync(path.join(home, '.claude', 'skills', 'api-design')));
  assert.equal(fs.existsSync(path.join(home, '.claude', 'skills', 'clickhouse-io')), false);
  assert.equal(fs.existsSync(path.join(home, '.codex')), false);
  assert.match(fs.readFileSync(path.join(home, '.agents', 'harness-local.md'), 'utf8'), /^<!--/);
  // The next run starts from the saved answers, and an existing notes file is not overwritten.
  fs.writeFileSync(path.join(home, '.agents', 'harness-local.md'), 'mine\n');
  const answers = path.join(home, '.agents', 'harness-wizard.json');
  // The install above is now found and listed first (the real home remembers the custom home); 4 skips to a new install.
  const preview = wizard(['4', '', ...DEFAULTS, '2'], ['--dry-run', '--answers', answers], { harness: copy });
  assert.match(preview.stdout, /Command: {4}node tools\/install\.cjs --home .* --providers claude --exclude-skills .* --env ECC_HOOK_PROFILE=strict/);
  assert.match(wizard(['4', '', ...DEFAULTS, INSTALL_NOW], ['--answers', answers], { harness: copy }).stdout, /Kept the existing/);
  assert.equal(fs.readFileSync(path.join(home, '.agents', 'harness-local.md'), 'utf8'), 'mine\n');
});

test('every skill folder is in exactly one section', () => {
  const folders = fs.readdirSync(path.join(HARNESS, 'skills')).filter(name => fs.existsSync(path.join(HARNESS, 'skills', name, 'SKILL.md')));
  const placed = groups.flatMap(item => item.skills);
  assert.deepEqual(placed.filter((name, i) => placed.indexOf(name) !== i), [], 'listed twice');
  assert.deepEqual(placed.filter(name => !folders.includes(name)), [], 'listed but no such skill');
  assert.deepEqual(folders.filter(name => !name.startsWith('source-command-') && !placed.includes(name)), [], 'in no section: add it to core/skill-groups.json');
  assert.deepEqual(placed.filter(name => name.startsWith('source-command-')), [], 'slash commands form their own section');
  assert.equal(groups.length, 9);
});
