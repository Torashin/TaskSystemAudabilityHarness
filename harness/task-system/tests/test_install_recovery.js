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
  return { folder, copy, home, put, tool, ok, originals };
}

test('an assistant added by a later install, and a folder made since, come back on uninstall', t => {
  const s = setup(t);
  s.ok('install.cjs', s.home, '--providers', 'codex'); s.ok('install.cjs', s.home); s.put('.claude/rules/mine.md', 'my own rule'); s.ok('install.cjs', s.home);
  s.ok('uninstall.cjs', s.home); s.originals();
  assert.equal(fs.readFileSync(path.join(s.home, '.claude/rules/mine.md'), 'utf8'), 'my own rule');
});

test('an install cut off at any point is undone by the next one, and uninstall gives the originals back', t => {
  const s = setup(t), file = path.join(s.copy, 'tools', 'install.cjs'), whole = fs.readFileSync(file, 'utf8');
  for (const [name, at] of [['before the links', '  if (wants(\'claude\')) preserve('], ['half-way', '  const instructions = [];'], ['before the record', '  fs.mkdirSync(backup, { recursive: true });\n  // restore']]) {
    assert.equal(whole.split(at).length, 2, name); fs.writeFileSync(file, whole.replace(at, () => 'process.exit(9);\n' + at));
    assert.equal(s.tool('install.cjs', s.home).status, 9, name); fs.writeFileSync(file, whole);
    assert.match(s.ok('install.cjs', s.home).stderr, /cut off/, name); s.ok('uninstall.cjs', s.home); s.originals();
  }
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
