'use strict';
// Uninstalling after an install in two steps or one that was cut off gives the owner's own files back.
// Runs from a copy of this folder with scratch homes.
// Run: node --test task-system/tests/test_install_recovery.js
const test = require('node:test'), assert = require('node:assert/strict');
const fs = require('node:fs'), os = require('node:os'), path = require('node:path');
const { spawnSync } = require('node:child_process');

function setup(t) {
  const folder = fs.realpathSync.native(fs.mkdtempSync(path.join(os.tmpdir(), 'harness-recovery-'))), copy = path.join(folder, 'harness'), home = path.join(folder, 'home');
  t.after(() => fs.rmSync(folder, { recursive: true, force: true }));
  fs.cpSync(path.resolve(__dirname, '..', '..'), copy, { recursive: true, filter: from => !/[\\/](\.git|state|generated|installation\.json|validation\.json)$/.test(from) });
  const put = (file, text) => { fs.mkdirSync(path.dirname(path.join(home, file)), { recursive: true }); fs.writeFileSync(path.join(home, file), text); };
  put('.claude/settings.json', '\uFEFF{"model":"mine"}'); put('.claude/CLAUDE.md', 'my rules'); put('.claude/skills/mine/SKILL.md', 'my skill'); put('.codex/config.toml', 'model = "mine"\n');
  const env = { ...process.env, USERPROFILE: path.join(folder, 'safe'), HOME: path.join(folder, 'safe') };
  const tool = (name, ...args) => spawnSync(process.execPath, [path.join(copy, 'tools', name), ...args], { env, encoding: 'utf8', windowsHide: true });
  const ok = (...args) => { const r = tool(...args); assert.equal(r.status, 0, r.stderr); return r; };
  const originals = () => {
    assert.match(fs.readFileSync(path.join(home, '.claude/settings.json'), 'utf8'), /^\uFEFF\{"model":"mine"\}$/);
    assert.equal(fs.readFileSync(path.join(home, '.claude/CLAUDE.md'), 'utf8'), 'my rules');
    assert.equal(fs.readFileSync(path.join(home, '.claude/skills/mine/SKILL.md'), 'utf8'), 'my skill');
    assert.equal(fs.readFileSync(path.join(home, '.codex/config.toml'), 'utf8'), 'model = "mine"\n');
    assert.ok(!fs.existsSync(path.join(home, '.codex/hooks.json')));
  };
  return { folder, copy, home, env, put, tool, ok, originals };
}

test('an assistant added by a later install, and a folder made since, come back on uninstall', t => {
  const s = setup(t);
  s.ok('install.cjs', s.home, '--providers', 'codex'); s.ok('install.cjs', s.home); s.put('.claude/rules/mine.md', 'my own rule'); s.ok('install.cjs', s.home);
  s.ok('uninstall.cjs', s.home); s.originals();
  assert.equal(fs.readFileSync(path.join(s.home, '.claude/rules/mine.md'), 'utf8'), 'my own rule');
});

// Loaded before a tool: it stops dead just before its Nth change to a file.
const CUT = `const fs = require('fs'); let n = 0, inside = 0;
for (const name of ['renameSync', 'writeFileSync', 'appendFileSync', 'linkSync', 'symlinkSync', 'unlinkSync', 'rmdirSync', 'rmSync', 'mkdirSync', 'copyFileSync', 'cpSync']) {
  const real = fs[name];
  fs[name] = (...args) => { if (inside) return real(...args); if (++n === Number(process.env.CUT)) process.reallyExit(137); inside++; try { return real(...args); } finally { inside--; } };
}`;
// The steps sampled, so that the test stays short: every fifteenth, from a different start each time.
for (const [name, before, cut, after] of [
  ['a first install', [], ['install.cjs'], []], ['a first install, then the same again', [], ['install.cjs'], [['install.cjs']]],
  ['adding a second assistant', [['install.cjs', '--providers', 'codex']], ['install.cjs', '--providers', 'claude'], []],
  ['adding a second assistant, then the same again', [['install.cjs', '--providers', 'claude']], ['install.cjs', '--providers', 'codex'], [['install.cjs', '--providers', 'codex']]],
  ['an uninstall', [['install.cjs']], ['uninstall.cjs'], []],
]) test('cut off part-way, uninstall still gives the originals back: ' + name, t => {
  const s = setup(t), cutter = path.join(s.folder, 'cut.cjs'); fs.writeFileSync(cutter, CUT);
  const at = ([tool, ...rest]) => [tool, s.home, ...rest];
  let finished = false;
  for (let step = 4 + name.length % 15; !finished; step += 15) {
    for (const args of before) s.ok(...at(args));
    const [tool, ...rest] = at(cut), r = spawnSync(process.execPath, ['-r', cutter, path.join(s.copy, 'tools', tool), ...rest], { env: { ...s.env, CUT: String(step) }, encoding: 'utf8', windowsHide: true });
    finished = r.status === 0; assert.ok(finished || r.status === 137, r.stderr);
    for (const args of after) s.ok(...at(args));
    if (!(finished && name === 'an uninstall')) s.ok('uninstall.cjs', s.home);
    s.originals();
    assert.deepEqual(fs.readdirSync(s.copy).filter(file => file.startsWith('installation.json')), [], 'nothing is left of the record at step ' + step);
  }
});

test('what the owner puts in place after an install comes back on uninstall, updated or not', t => {
  const s = setup(t), read = file => fs.readFileSync(path.join(s.home, file), 'utf8');
  for (const updates of [0, 2]) {
    s.ok('install.cjs', s.home);
    fs.unlinkSync(path.join(s.home, '.codex/AGENTS.md')); s.put('.codex/AGENTS.md', 'new rules');
    fs.unlinkSync(path.join(s.home, '.codex/hooks.json')); s.put('.codex/hooks.json', '{"mine":1}');
    s.put('dot/style.md', 'new style'); fs.unlinkSync(path.join(s.home, '.claude/output-styles')); fs.symlinkSync(path.join(s.home, 'dot'), path.join(s.home, '.claude/output-styles'), 'junction');
    for (let n = 0; n < updates; n++) s.ok('install.cjs', s.home);
    s.ok('uninstall.cjs', s.home);
    assert.deepEqual([read('.codex/AGENTS.md'), read('.codex/hooks.json'), read('.claude/output-styles/style.md')], ['new rules', '{"mine":1}', 'new style'], updates + ' updates');
    for (const file of ['.codex/AGENTS.md', '.codex/hooks.json', '.claude/output-styles']) fs.unlinkSync(path.join(s.home, file));
  }
});

test('an older record that names one backup still gives back what a second one holds', t => {
  const s = setup(t), record = path.join(s.copy, 'installation.json');
  s.ok('install.cjs', s.home, '--providers', 'claude'); s.ok('install.cjs', s.home, '--providers', 'codex'); s.ok('install.cjs', s.home);
  const { restores, ...older } = JSON.parse(fs.readFileSync(record, 'utf8')); assert.ok(restores); fs.writeFileSync(record, JSON.stringify(older));
  s.ok('uninstall.cjs', s.home); s.originals();
});

test('the owner\'s own hooks stay through installs, even one whose path looks like ours', t => {
  const s = setup(t), file = path.join(s.home, '.claude/settings.json'), read = () => JSON.parse(fs.readFileSync(file, 'utf8'));
  const own = [{ hooks: [{ type: 'command', command: 'echo mine' }, { type: 'command', command: 'node C:/mine/tools/dispatch.cjs go' }] }];
  s.put('.claude/settings.json', JSON.stringify({ hooks: { Stop: own } }));
  for (let n = 0; n < 2; n++) { s.ok('install.cjs', s.home); assert.deepEqual(read().hooks.Stop[0], own[0]); assert.equal(read().hooks.SessionStart.length, 1); }
  s.ok('install.cjs', '--isolated', '--home', s.home);
  assert.deepEqual(JSON.parse(fs.readFileSync(path.join(s.home, '.agents/coding-harness/.claude/settings.json'), 'utf8')).hooks.Stop[0], own[0]);
});

test('updating one assistant keeps the other one\'s values, and a value changed by hand stays', t => {
  const s = setup(t), profile = path.join(s.home, '.agents/coding-harness'), json = file => JSON.parse(fs.readFileSync(file, 'utf8'));
  for (const where of [[], ['--isolated']]) {
    s.ok('install.cjs', '--home', s.home, ...where, '--env', 'ECC_TASK_FLOW=standard'); s.ok('install.cjs', '--home', s.home, ...where, '--providers', 'codex');
    const record = json(where.length ? path.join(profile, 'harness-options.json') : path.join(s.home, '.agents/harness-installation.json'));
    assert.deepEqual([record.providers, record.envOverrides], [['claude', 'codex'], { ECC_TASK_FLOW: 'standard' }]);
  }
  const { prepare, recorded } = require(path.join(s.copy, 'tools/coding-profile.cjs')); prepare(s.home, profile, s.copy, recorded(profile));
  assert.match(fs.readFileSync(path.join(profile, 'claude-harness.ps1'), 'utf8'), /ECC_TASK_FLOW = 'standard'/);
  assert.match(fs.readFileSync(path.join(profile, 'codex-harness.ps1'), 'utf8'), /ECC_TASK_FLOW = 'lean'/);
  const file = path.join(profile, '.claude/settings.json'), settings = json(file); settings.env.ECC_TASK_FLOW = 'lean'; fs.writeFileSync(file, JSON.stringify(settings));
  s.ok('install.cjs', '--home', s.home, '--isolated'); assert.equal(json(file).env.ECC_TASK_FLOW, 'lean');
});

test('an isolated profile follows a new checkout after the old one has gone', t => {
  const s = setup(t), moved = s.copy + '-new';
  s.ok('install.cjs', '--isolated', '--home', s.home);
  fs.cpSync(s.copy, moved, { recursive: true, filter: from => !/[\\/]generated$/.test(from) }); fs.renameSync(s.copy, s.copy + '-gone');
  const r = spawnSync(process.execPath, [path.join(moved, 'tools/install.cjs'), '--isolated', '--home', s.home], { env: s.env, encoding: 'utf8' }); assert.equal(r.status, 0, r.stderr);
  assert.ok(fs.readFileSync(path.join(s.home, '.agents/coding-harness/.claude/CLAUDE.md'), 'utf8').includes(moved.replace(/\\/g, '/')));
});

test('a plain install and an isolated one never take over another home\'s copy', t => {
  const s = setup(t), other = path.join(s.folder, 'safe'), notes = home => fs.readFileSync(path.join(home, '.agents/coding-harness/.claude/CLAUDE.md'), 'utf8');
  s.put('.agents/about-me.md', 'First person.'); fs.mkdirSync(path.join(other, '.agents'), { recursive: true }); fs.writeFileSync(path.join(other, '.agents/about-me.md'), 'Second person.');
  s.ok('install.cjs', '--isolated', '--home', s.home);
  assert.match(s.tool('install.cjs', '--isolated', '--home', other).stderr, /another copy/);
  s.ok('install.cjs'); // no home given: the current user's, which is `other`
  assert.match(notes(s.home), /First person/); assert.match(fs.readFileSync(path.join(other, '.claude/CLAUDE.md'), 'utf8'), /Second person/);
  s.ok('install.cjs', s.home); s.ok('uninstall.cjs', s.home); s.originals(); assert.ok(fs.existsSync(path.join(other, '.claude/CLAUDE.md')));
});

test('validate passes for Codex alone beside the owner\'s own Claude files', t => {
  const s = setup(t); s.put('.claude/AGENTS.md', 'mine'); s.ok('install.cjs', s.home, '--providers', 'codex'); assert.match(s.ok('validate.cjs').stdout, /"status":"pass"/);
});

test('links left by a cut-off install do not block the next one', t => {
  const s = setup(t), catalog = path.join(s.home, '.agents/harness-skill-catalog/claude'); fs.mkdirSync(catalog, { recursive: true });
  fs.symlinkSync(path.join(s.copy, 'skills', 'effort-high'), path.join(catalog, 'effort-high'), 'junction');
  s.ok('install.cjs', s.home);
});

test('validate passes straight after an ordinary install, and a second home leaves the first alone', t => {
  const s = setup(t); s.ok('install.cjs', s.home); assert.match(s.ok('validate.cjs').stdout, /"status":"pass"/);
  const first = fs.readFileSync(path.join(s.home, '.claude/CLAUDE.md'), 'utf8'), other = path.join(s.folder, 'other');
  fs.mkdirSync(path.join(other, '.agents'), { recursive: true }); fs.writeFileSync(path.join(other, '.agents/about-me.md'), 'Somebody else.');
  s.ok('install.cjs', other); assert.match(fs.readFileSync(path.join(other, '.claude/CLAUDE.md'), 'utf8'), /Somebody else/);
  const refused = s.tool('install.cjs', '--isolated', '--home', other); assert.equal(refused.status, 1); assert.match(refused.stderr, /another copy/);
  assert.equal(fs.readFileSync(path.join(s.home, '.claude/CLAUDE.md'), 'utf8'), first); s.ok('uninstall.cjs', s.home); s.originals();
});
