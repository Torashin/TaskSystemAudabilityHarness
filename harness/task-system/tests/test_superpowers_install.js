'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { spawnSync } = require('node:child_process');
const { pinnedFixture } = require('./superpowers-fixture.cjs');
const { skillCatalog } = require('../../tools/superpowers.cjs');

test('a colliding plugin skill cannot replace a harness skill', t => {
  const work = fs.mkdtempSync(path.join(os.tmpdir(), 'skill-collision-'));
  t.after(() => fs.rmSync(work, { recursive: true, force: true }));
  const base = path.join(work, 'skills'), original = path.join(base, 'mine'), plugin = path.join(work, 'plugin');
  fs.mkdirSync(original, { recursive: true });
  fs.mkdirSync(plugin);
  assert.throws(() => skillCatalog(base, path.join(work, 'backup'), [['mine', plugin]]), /Conflicting skill/);
  assert.equal(fs.lstatSync(original).isDirectory(), true);
});

test('Superpowers is shared, checked before switching, and removable without losing a local skill', t => {
  const work = fs.mkdtempSync(path.join(os.tmpdir(), 'shared-superpowers-'));
  t.after(() => fs.rmSync(work, { recursive: true, force: true }));
  const root = path.join(work, 'harness'), home = path.join(work, 'home'), record = path.join(work, 'install.json');
  fs.cpSync(path.resolve(__dirname, '../..'), root, {
    recursive: true, filter: file => !['.git', 'generated', 'state', 'installation.json', 'validation.json'].includes(path.basename(file)),
  });
  const source = pinnedFixture(root, path.join(work, 'plugin'));
  const call = (name, ...args) => spawnSync(process.execPath, [path.join(root, 'tools', name + '.cjs'), ...args], {
    env: { ...process.env, HOME: home, USERPROFILE: home }, encoding: 'utf8', windowsHide: true,
  });
  const install = (...args) => call('install', home, record, ...args);
  const success = result => assert.equal(result.status, 0, result.stderr);
  const catalogs = ['.claude', '.codex', '.agents'].map(provider => path.join(home, provider, 'skills'));
  const pluginSkill = 'using-superpowers';
  fs.mkdirSync(path.join(catalogs[0], 'original'), { recursive: true });
  success(install('--superpowers', source));
  for (const dir of catalogs) {
    assert.equal(fs.realpathSync(path.join(dir, pluginSkill)), fs.realpathSync(path.join(source, 'skills', pluginSkill)));
    assert.equal(fs.realpathSync(path.join(dir, 'experiment-queue')), fs.realpathSync(path.join(root, 'skills/experiment-queue')));
  }
  assert.equal(fs.existsSync(path.join(root, 'skills', pluginSkill)), false);

  const previous = fs.realpathSync(catalogs[0]);
  fs.mkdirSync(path.join(catalogs[0], 'mine'));
  fs.writeFileSync(path.join(catalogs[0], 'mine/SKILL.md'), '# Mine\n');
  fs.appendFileSync(path.join(source, 'skills', pluginSkill, 'SKILL.md'), 'tampered\n');
  const refused = install('--superpowers', source);
  assert.notEqual(refused.status, 0);
  assert.match(refused.stderr, /checksum mismatch/);
  assert.equal(fs.realpathSync(catalogs[0]), previous);
  const settingsPath = path.join(home, '.claude/settings.json'), settings = fs.readFileSync(settingsPath);
  fs.writeFileSync(settingsPath, '{invalid');
  assert.notEqual(install().status, 0);
  for (const dir of catalogs) assert.equal(fs.realpathSync(dir), previous);
  fs.writeFileSync(settingsPath, settings);
  for (const args of [['--without-superpowers'], []]) {
    success(install(...args));
    for (const dir of catalogs) {
      assert.equal(fs.existsSync(path.join(dir, pluginSkill)), false);
      assert.equal(fs.readFileSync(path.join(dir, 'mine/SKILL.md'), 'utf8'), '# Mine\n');
    }
  }
  success(call('uninstall', home, record));
  assert.deepEqual(fs.readdirSync(catalogs[0]), ['original']);
  assert.equal(fs.existsSync(path.join(previous, 'mine/SKILL.md')), true);
});
