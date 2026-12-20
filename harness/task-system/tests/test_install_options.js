'use strict';
// install.cjs options: --providers, --exclude-skills, --env, --disable-hooks, --output-style, --help.
// Runs from a copy of this folder; every install goes to a scratch home, with HOME and USERPROFILE
// pointing at scratch too.
// Run: node --test task-system/tests/test_install_options.js
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { spawnSync } = require('node:child_process');
const { pinnedFixture } = require('./superpowers-fixture.cjs');
const DIR = fs.mkdtempSync(path.join(os.tmpdir(), 'harness-options-'));
test.after(() => fs.rmSync(DIR, { recursive: true, force: true }));
const COPY = path.join(DIR, 'harness'), SAFE_HOME = path.join(DIR, 'safe-home');
fs.cpSync(path.resolve(__dirname, '..', '..'), COPY, { recursive: true, filter: from => !/[\\/](\.git|state|generated|installation\.json|validation\.json)$/.test(from) });
for (const folder of ['synced/mine', '.trash/old']) fs.mkdirSync(path.join(COPY, 'skills', folder), { recursive: true });
const options = require(path.join(COPY, 'tools', 'install-options.cjs'));
const run = (tool, args, extra = {}) => spawnSync(process.execPath, [path.join(COPY, 'tools', tool), ...args],
  { env: { ...process.env, USERPROFILE: SAFE_HOME, HOME: SAFE_HOME, ...extra }, encoding: 'utf8', windowsHide: true, timeout: 300000 });
const ok = result => { assert.equal(result.status, 0, result.stderr); return result; };
let count = 0;
const fresh = () => { const home = path.join(DIR, 'home' + ++count); return { home, record: path.join(DIR, 'record' + count + '.json') }; };
const install = (home, record, ...args) => run('install.cjs', [home, record, ...args]);
const json = file => JSON.parse(fs.readFileSync(file, 'utf8'));
const real = file => fs.realpathSync(file);
// api-design has no command of the same name, so excluding it drops it from skillOverrides too.
const [EXCLUDED, OTHER] = ['api-design', 'tdd-workflow'];

test('--help names every flag', () => {
  const out = ok(run('install.cjs', ['--help'])).stdout;
  for (const flag of ['--home', '--isolated', '--system-wide', '--version', '--superpowers', '--without-superpowers', '--providers', '--exclude-skills', '--env', '--disable-hooks', '--output-style', '--help']) {
    assert.ok(out.split('\n').some(line => line.trim().startsWith(flag)), flag);
  }
});

test('the module lists what the wizard may offer', () => {
  assert.deepEqual(options.ENV_KEYS, ['ECC_HOOK_PROFILE', 'ECC_TASK_FLOW', 'ECC_FILE_SIZE_LIMIT', 'HARNESS_BOARD_CONTEXT']);
  assert.ok(options.hookIds(COPY).includes('task-gate'));
  assert.ok(options.skillNames(COPY).includes(EXCLUDED) && !options.skillNames(COPY).includes('synced'));
  const parsed = options.parseInstallArgs(['--providers', 'codex', '--env', 'ECC_FILE_SIZE_LIMIT=900', '--disable-hooks', 'task-gate,file-size-gate', '--exclude-skills', EXCLUDED], COPY);
  assert.deepEqual([parsed.providers, parsed.envOverrides, parsed.excludeSkills],
    [['codex'], { ECC_FILE_SIZE_LIMIT: '900', ECC_DISABLED_HOOKS: 'task-gate,file-size-gate' }, [EXCLUDED]]);
});

for (const [name, args, message] of [
  ['an unknown provider', ['--providers', 'claude,gemini'], /Unknown --providers value: gemini/],
  ['an empty provider list', ['--providers', ''], /--providers needs/],
  ['an unknown skill', ['--exclude-skills', 'no-such-skill'], /Unknown --exclude-skills value: no-such-skill/],
  ['the queue skill', ['--exclude-skills', 'experiment-queue'], /Cannot exclude experiment-queue/],
  ['a folder that is not a skill', ['--exclude-skills', 'synced'], /Unknown --exclude-skills value: synced/],
  ['an env key outside the list', ['--env', 'PATH=/x'], /cannot set PATH/],
  ['hooks through --env', ['--env', 'ECC_DISABLED_HOOKS=task-gate'], /use --disable-hooks/],
  ['a bad profile', ['--env', 'ECC_HOOK_PROFILE=loud'], /must be minimal\|standard\|strict/],
  ['a bad task flow', ['--env', 'ECC_TASK_FLOW=heavy'], /must be lean\|standard/],
  ['a zero size limit', ['--env', 'ECC_FILE_SIZE_LIMIT=0'], /positive integer/],
  ['a bad board setting', ['--env', 'HARNESS_BOARD_CONTEXT=maybe'], /must be on\|off/],
  ['an unknown hook', ['--disable-hooks', 'task-gate,nope'], /Unknown --disable-hooks value: nope/],
  ['an unknown style', ['--output-style', 'loud'], /--output-style must be/],
  ['a style without Claude', ['--providers', 'codex', '--output-style', 'none'], /Claude only/],
]) {
  test('refuses ' + name + ' and installs nothing', () => {
    const { home, record } = fresh();
    const result = install(home, record, ...args);
    assert.equal(result.status, 1);
    assert.match(result.stderr, message);
    assert.equal(fs.existsSync(path.join(home, '.claude')), false);
    assert.equal(fs.existsSync(record), false);
  });
}

test('--providers claude leaves the Codex home alone, and uninstall restores it', () => {
  const { home, record } = fresh();
  fs.mkdirSync(path.join(home, '.codex'), { recursive: true });
  fs.writeFileSync(path.join(home, '.codex/config.toml'), 'model = "mine"\n');
  fs.writeFileSync(path.join(home, '.codex/AGENTS.md'), 'my codex notes\n');
  fs.mkdirSync(path.join(home, '.claude'), { recursive: true });
  fs.writeFileSync(path.join(home, '.claude/settings.json'), '{"theme":"dark"}');
  ok(install(home, record, '--providers', 'claude'));
  assert.deepEqual(json(record).providers, ['claude']);
  assert.equal(fs.readFileSync(path.join(home, '.codex/config.toml'), 'utf8'), 'model = "mine"\n');
  assert.equal(fs.readFileSync(path.join(home, '.codex/AGENTS.md'), 'utf8'), 'my codex notes\n');
  for (const name of ['skills', 'hooks.json', 'task-system']) assert.equal(fs.existsSync(path.join(home, '.codex', name)), false, name);
  assert.equal(fs.existsSync(path.join(home, '.agents/skills')), false);
  assert.ok(fs.existsSync(path.join(home, '.claude/skills/experiment-queue')));
  assert.ok(json(path.join(home, '.claude/settings.json')).hooks);
  ok(run('uninstall.cjs', [home, record]));
  assert.equal(fs.readFileSync(path.join(home, '.codex/config.toml'), 'utf8'), 'model = "mine"\n');
  assert.equal(fs.readFileSync(path.join(home, '.codex/AGENTS.md'), 'utf8'), 'my codex notes\n');
  assert.equal(fs.readFileSync(path.join(home, '.claude/settings.json'), 'utf8'), '{"theme":"dark"}');
  assert.equal(fs.existsSync(path.join(home, '.claude/skills')), false);
});

test('--providers codex skips Claude settings, links and instructions', () => {
  const { home, record } = fresh();
  ok(install(home, record, '--providers', 'codex'));
  assert.equal(fs.existsSync(path.join(home, '.claude')), false);
  assert.ok(fs.existsSync(path.join(home, '.codex/hooks.json')) && fs.existsSync(path.join(home, '.codex/AGENTS.md')));
  assert.ok(fs.existsSync(path.join(home, '.agents/skills/experiment-queue')));
  ok(install(home, record, '--providers', 'claude'));
  assert.deepEqual(json(record).providers, ['claude', 'codex'], 'the earlier Codex links stay recorded for uninstall');
  ok(run('uninstall.cjs', [home, record]));
  assert.equal(fs.existsSync(path.join(home, '.codex/hooks.json')), false);
});

const catalogOf = (home, provider) => path.join(home, '.agents/harness-skill-catalog', provider);

test('--exclude-skills filters each assistant\'s catalogue; synced is a real folder in the install; a plain reinstall puts the skills back', () => {
  const { home, record } = fresh();
  ok(install(home, record, '--exclude-skills', EXCLUDED));
  const skills = { '.claude': 'claude', '.codex': 'codex', '.agents': 'codex' };
  for (const [folder, provider] of Object.entries(skills)) {
    const dir = path.join(home, folder, 'skills');
    assert.equal(real(dir), real(catalogOf(home, provider)));
    assert.equal(fs.existsSync(path.join(dir, EXCLUDED)), false);
    assert.ok(fs.existsSync(path.join(dir, OTHER, 'SKILL.md')));
    assert.ok(fs.existsSync(path.join(dir, 'experiment-queue/SKILL.md')));
    assert.equal(fs.existsSync(path.join(dir, '.trash')), false, 'harness folders that are not skills are not linked');
  }
  const claude = path.join(home, '.claude/skills');
  assert.equal(fs.lstatSync(path.join(claude, 'synced')).isDirectory(), true);
  fs.mkdirSync(path.join(claude, 'synced/mine'), { recursive: true });
  fs.writeFileSync(path.join(claude, 'synced/mine/SKILL.md'), '# synced\n');
  assert.equal(fs.existsSync(path.join(COPY, 'skills/synced/mine/SKILL.md')), false, 'synced writes stay out of the harness folder');
  assert.deepEqual(json(record).excludeSkills, [EXCLUDED]);
  const settings = json(path.join(home, '.claude/settings.json'));
  // Installed or left out, a skill needs no override: an installed one is listed in full, a left-out one is not linked.
  assert.deepEqual([EXCLUDED in settings.skillOverrides, OTHER in settings.skillOverrides, settings.skillOverrides.plan], [false, false, 'user-invocable-only']);
  const toml = fs.readFileSync(path.join(home, '.codex/config.toml'), 'utf8');
  assert.ok(!toml.includes(JSON.stringify(real(path.join(COPY, 'skills', EXCLUDED, 'SKILL.md')))));
  assert.ok(!toml.includes(JSON.stringify(real(path.join(COPY, 'skills', OTHER, 'SKILL.md')))), 'an installed skill stays enabled in Codex');
  ok(install(home, record, '--exclude-skills', EXCLUDED + ',' + OTHER));
  assert.equal(fs.existsSync(path.join(claude, OTHER)), false);
  // --skills names what to install; experiment-queue always comes too, and a command left out is off for Claude.
  ok(install(home, record, '--skills', OTHER));
  assert.deepEqual([EXCLUDED, OTHER, 'experiment-queue'].map(name => fs.existsSync(path.join(claude, name))), [false, true, true]);
  assert.equal(json(path.join(home, '.claude/settings.json')).skillOverrides.plan, 'off');
  assert.throws(() => options.parseInstallArgs(['--skills', OTHER, '--exclude-skills', EXCLUDED], COPY), /not both/);
  ok(install(home, record));
  assert.ok(fs.existsSync(path.join(claude, EXCLUDED, 'SKILL.md')));
  assert.equal(fs.readFileSync(path.join(claude, 'synced/mine/SKILL.md'), 'utf8'), '# synced\n', 'a reinstall keeps the synced skills');
  assert.ok(fs.existsSync(path.join(claude, OTHER, 'SKILL.md')));
  assert.ok(fs.existsSync(path.join(COPY, 'skills', EXCLUDED, 'SKILL.md')), 'the harness folder is untouched');
  const removed = ok(run('uninstall.cjs', [home, record]));
  assert.equal(fs.existsSync(path.join(home, '.agents/harness-skill-catalog')), false);
  assert.equal(fs.readFileSync(path.join(home, '.claude/skills/synced/mine/SKILL.md'), 'utf8'), '# synced\n', 'uninstall copies the synced skills back for Claude');
  assert.ok(fs.existsSync(path.join(JSON.parse(removed.stdout).saved, '.agents/harness-skill-catalog/claude/synced/mine/SKILL.md')), 'and the originals stay in the uninstall backup');
});

test('--exclude-skills combines with --superpowers and keeps a skill the owner added', () => {
  const { home, record } = fresh();
  const source = pinnedFixture(COPY, path.join(DIR, 'plugin'));
  ok(install(home, record, '--superpowers', source, '--exclude-skills', EXCLUDED));
  const dir = path.join(home, '.claude/skills');
  assert.ok(fs.existsSync(path.join(dir, 'using-superpowers/SKILL.md')));
  assert.equal(fs.existsSync(path.join(dir, EXCLUDED)), false);
  fs.mkdirSync(path.join(dir, 'later'));
  fs.writeFileSync(path.join(dir, 'later/SKILL.md'), '# Later\n');
  ok(install(home, record, '--superpowers', source, '--exclude-skills', EXCLUDED));
  assert.ok(fs.existsSync(path.join(dir, 'later/SKILL.md')) && fs.existsSync(path.join(dir, 'using-superpowers/SKILL.md')));
  ok(install(home, record, '--without-superpowers'));
  assert.equal(real(dir), real(catalogOf(home, 'claude')));
  assert.equal(fs.existsSync(path.join(dir, 'using-superpowers')), false);
  assert.ok(fs.existsSync(path.join(dir, 'later/SKILL.md')) && fs.existsSync(path.join(dir, EXCLUDED)));
});

test('--env and --disable-hooks reach Claude settings, both assistants\' hook env files and the record; a plain reinstall retires them', () => {
  const { home, record } = fresh();
  ok(install(home, record, '--env', 'ECC_TASK_FLOW=standard', '--env', 'ECC_FILE_SIZE_LIMIT=900', '--env', 'HARNESS_BOARD_CONTEXT=off', '--disable-hooks', 'task-gate,board-changes'));
  const expected = { ECC_TASK_FLOW: 'standard', ECC_FILE_SIZE_LIMIT: '900', HARNESS_BOARD_CONTEXT: 'off', ECC_DISABLED_HOOKS: 'task-gate,board-changes' };
  const settings = json(path.join(home, '.claude/settings.json'));
  assert.deepEqual(settings.env, { ECC_HOOK_PROFILE: 'minimal', ...expected });
  for (const provider of ['.claude', '.codex']) assert.deepEqual(json(path.join(home, provider, 'harness-env.json')), expected);
  assert.deepEqual(json(record).envOverrides, expected);
  ok(install(home, record));
  assert.deepEqual(json(path.join(home, '.claude/settings.json')).env, { ECC_HOOK_PROFILE: 'minimal', ECC_TASK_FLOW: 'lean' });
  for (const provider of ['.claude', '.codex']) assert.equal(fs.existsSync(path.join(home, provider, 'harness-env.json')), false);
  assert.deepEqual(json(record).envOverrides, {});
});

function sessionRepo() {
  const work = fs.mkdtempSync(path.join(os.tmpdir(), 'options-hook-'));
  const git = (...args) => ok(spawnSync('git', args, { cwd: work, encoding: 'utf8', windowsHide: true }));
  git('init', '-q'); git('config', 'user.email', 't@t'); git('config', 'user.name', 't');
  fs.writeFileSync(path.join(work, 'seed.txt'), 'seed\n');
  git('add', '.'); git('commit', '-qm', 'seed');
  fs.mkdirSync(path.join(work, 'task_list/open'), { recursive: true });
  fs.writeFileSync(path.join(work, 'task_list/open/01_active.md'), '---\nid: "01"\nstatus: in_progress\nfiles:\n  - a.py\n---\n');
  fs.writeFileSync(path.join(work, 'a.py'), 'x = 1\n');
  return work;
}
const write = (provider, work, config, file) => {
  const input = { tool_name: 'Write', cwd: work, session_id: 'options', tool_input: { file_path: path.join(work, file), content: 'y = 2\n' } };
  const env = { ...process.env, USERPROFILE: SAFE_HOME, HOME: SAFE_HOME, CLAUDE_CONFIG_DIR: config, CODEX_HOME: config };
  for (const key of ['ECC_DISABLED_HOOKS', 'ECC_TASK_FLOW', 'CLAUDE_CODE_SESSION_ID']) delete env[key];
  return spawnSync(process.execPath, [path.join(COPY, 'tools/dispatch.cjs'), provider, 'PreToolUse'], { input: JSON.stringify(input), env, encoding: 'utf8', windowsHide: true });
};

test('a disabled task-gate lets a second code file through on both assistants; the default still blocks it', t => {
  const work = sessionRepo(), { home, record } = fresh();
  t.after(() => fs.rmSync(work, { recursive: true, force: true }));
  ok(install(home, record));
  const claude = path.join(home, '.claude'), codex = path.join(home, '.codex');
  assert.equal(write('claude', work, claude, 'b.py').status, 2, 'default blocks the file the task does not list');
  assert.match(write('codex', work, codex, 'b.py').stdout, /"deny"/);
  assert.equal(write('claude', work, claude, 'a.py').status, 0, 'a listed file passes');
  ok(install(home, record, '--disable-hooks', 'task-gate'));
  assert.equal(write('claude', work, claude, 'b.py').status, 0);
  assert.doesNotMatch(write('codex', work, codex, 'b.py').stdout, /"deny"/);
  ok(install(home, record));
  assert.equal(write('claude', work, claude, 'b.py').status, 2, 'reinstalling without the flag turns the gate back on');
});

test('ECC_DISABLED_HOOKS in the environment also skips a policy hook', t => {
  const work = sessionRepo();
  t.after(() => fs.rmSync(work, { recursive: true, force: true }));
  const empty = fs.mkdtempSync(path.join(DIR, 'empty-'));
  const input = { tool_name: 'Write', cwd: work, session_id: 'options', tool_input: { file_path: path.join(work, 'b.py'), content: 'y = 2\n' } };
  const env = { ...process.env, USERPROFILE: SAFE_HOME, HOME: SAFE_HOME, CLAUDE_CONFIG_DIR: empty, ECC_DISABLED_HOOKS: 'task-gate' };
  assert.equal(spawnSync(process.execPath, [path.join(COPY, 'tools/dispatch.cjs'), 'claude', 'PreToolUse'], { input: JSON.stringify(input), env, encoding: 'utf8', windowsHide: true }).status, 0);
});

test('--env ECC_FILE_SIZE_LIMIT changes the size the gate allows', t => {
  const work = sessionRepo(), { home, record } = fresh();
  t.after(() => fs.rmSync(work, { recursive: true, force: true }));
  const big = 'x = 1\n'.repeat(30);
  const attempt = () => spawnSync(process.execPath, [path.join(COPY, 'tools/dispatch.cjs'), 'claude', 'PreToolUse'], {
    input: JSON.stringify({ tool_name: 'Write', cwd: work, session_id: 'options', tool_input: { file_path: path.join(work, 'a.py'), content: big } }),
    env: { ...process.env, USERPROFILE: SAFE_HOME, HOME: SAFE_HOME, CLAUDE_CONFIG_DIR: path.join(home, '.claude'), ECC_TASK_FLOW: '' }, encoding: 'utf8', windowsHide: true });
  ok(install(home, record, '--env', 'ECC_FILE_SIZE_LIMIT=10'));
  assert.equal(attempt().status, 2);
  ok(install(home, record));
  assert.equal(attempt().status, 0);
});

test('--output-style none leaves the style unset, and removes one the harness set', () => {
  const first = fresh();
  ok(install(first.home, first.record));
  assert.equal(json(path.join(first.home, '.claude/settings.json')).outputStyle, 'plain-language');
  ok(install(first.home, first.record, '--output-style', 'none'));
  assert.equal('outputStyle' in json(path.join(first.home, '.claude/settings.json')), false);
  ok(install(first.home, first.record));
  assert.equal(json(path.join(first.home, '.claude/settings.json')).outputStyle, 'plain-language');
  const second = fresh();
  ok(install(second.home, second.record, '--output-style', 'none'));
  assert.equal('outputStyle' in json(path.join(second.home, '.claude/settings.json')), false);
  const third = fresh();
  fs.mkdirSync(path.join(third.home, '.claude'), { recursive: true });
  fs.writeFileSync(path.join(third.home, '.claude/settings.json'), '{"outputStyle":"concise"}');
  ok(install(third.home, third.record));
  ok(install(third.home, third.record, '--output-style', 'none'));
  assert.equal(json(path.join(third.home, '.claude/settings.json')).outputStyle, 'concise', "the owner's own style is never removed");
});

const DEFAULT_LAUNCHER = provider => {
  const variable = provider === 'codex' ? 'CODEX_HOME' : 'CLAUDE_CONFIG_DIR';
  return `$previousHome = $env:${variable}\n$previousFlow = $env:ECC_TASK_FLOW\ntry {\n  $env:${variable} = Join-Path $PSScriptRoot '.${provider}'\n  $env:ECC_TASK_FLOW = 'lean'\n  & ${provider} @args\n} finally {\n  $env:${variable} = $previousHome\n  $env:ECC_TASK_FLOW = $previousFlow\n}\n`;
};

test('isolated install: defaults keep the launchers, options change profile, catalogue, launchers and env files', () => {
  const home = path.join(DIR, 'isolated');
  ok(run('install.cjs', ['--isolated', '--home', home]));
  const profile = path.join(home, '.agents/coding-harness');
  for (const provider of ['codex', 'claude']) assert.equal(fs.readFileSync(path.join(profile, provider + '-harness.ps1'), 'utf8'), DEFAULT_LAUNCHER(provider));
  assert.equal(fs.existsSync(path.join(profile, 'harness-options.json')), false);
  const result = ok(run('install.cjs', ['--isolated', '--home', home, '--exclude-skills', EXCLUDED, '--env', 'ECC_TASK_FLOW=standard', '--env', 'ECC_FILE_SIZE_LIMIT=900', '--disable-hooks', 'task-gate', '--output-style', 'plain-language']));
  assert.deepEqual(JSON.parse(result.stdout).env, { ECC_TASK_FLOW: 'standard', ECC_FILE_SIZE_LIMIT: '900', ECC_DISABLED_HOOKS: 'task-gate' });
  for (const provider of ['claude', 'codex']) {
    assert.equal(real(path.join(profile, '.' + provider, 'skills')), real(path.join(profile, 'harness-skill-catalog', provider)));
    assert.deepEqual(json(path.join(profile, '.' + provider, 'harness-env.json')), { ECC_TASK_FLOW: 'standard', ECC_FILE_SIZE_LIMIT: '900', ECC_DISABLED_HOOKS: 'task-gate' });
  }
  assert.equal(fs.existsSync(path.join(profile, '.claude/skills', EXCLUDED)), false);
  const launcher = fs.readFileSync(path.join(profile, 'claude-harness.ps1'), 'utf8');
  assert.match(launcher, /\$env:ECC_TASK_FLOW = 'standard'/);
  assert.match(launcher, /\$env:ECC_FILE_SIZE_LIMIT = '900'/);
  assert.match(launcher, /\$env:ECC_DISABLED_HOOKS = 'task-gate'/);
  const settings = json(path.join(profile, '.claude/settings.json'));
  assert.equal(settings.env.ECC_FILE_SIZE_LIMIT, '900');
  assert.equal(settings.outputStyle, 'plain-language');
  ok(run('install.cjs', ['--isolated', '--home', home]));
  for (const provider of ['.claude', '.codex']) {
    assert.equal(real(path.join(profile, provider, 'skills', EXCLUDED)), real(path.join(COPY, 'skills', EXCLUDED)));
    assert.equal(fs.existsSync(path.join(profile, provider, 'harness-env.json')), false);
  }
  assert.equal(fs.readFileSync(path.join(profile, 'codex-harness.ps1'), 'utf8'), DEFAULT_LAUNCHER('codex'));
  assert.equal(json(path.join(profile, '.claude/settings.json')).env, undefined);
});

test('isolated --providers codex makes no Claude profile or launcher', () => {
  const home = path.join(DIR, 'isolated-codex');
  ok(run('install.cjs', ['--isolated', '--home', home, '--providers', 'codex']));
  const profile = path.join(home, '.agents/coding-harness');
  assert.ok(fs.existsSync(path.join(profile, 'codex-harness.ps1')) && fs.existsSync(path.join(profile, '.codex/hooks.json')));
  assert.equal(fs.existsSync(path.join(profile, 'claude-harness.ps1')), false);
  assert.equal(fs.existsSync(path.join(profile, '.claude')), false);
});
