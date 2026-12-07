'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { spawnSync } = require('node:child_process');

test('fresh install hides each unlisted harness skill in the native Codex config and keeps custom settings', t => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'harness-skill-visibility-'));
  t.after(() => fs.rmSync(dir, { recursive: true, force: true }));
  const source = path.join(dir, 'harness'), home = path.join(dir, 'home');
  fs.cpSync(path.resolve(__dirname, '../..'), source, { recursive: true,
    filter: file => !['.git', 'generated', 'state', 'installation.json', 'validation.json'].includes(path.basename(file)) });
  const config = path.join(home, '.codex/config.toml');
  fs.mkdirSync(path.dirname(config), { recursive: true });
  const initial = 'model = "my-model"\n';
  fs.writeFileSync(config, initial);
  const run = tool => {
    const result = spawnSync(process.execPath, [path.join(source, 'tools', tool), home], {
      env: { ...process.env, HOME: home, USERPROFILE: home }, encoding: 'utf8', windowsHide: true });
    assert.equal(result.status, 0, result.stderr);
  };
  run('install.cjs');
  const installed = fs.readFileSync(config, 'utf8');
  for (const rel of ['skills/claude-api', 'skills/deep-research', 'commands/code-review.md', 'commands/verify.md']) {
    assert.equal(fs.existsSync(path.join(home, '.claude', rel)), false, rel);
  }
  assert.equal(fs.realpathSync(path.join(home, '.claude/skills/experiment-queue')), fs.realpathSync(path.join(source, 'skills/experiment-queue')));
  const skillRoot = path.join(source, 'skills');
  for (const name of fs.readdirSync(skillRoot)) {
    const file = path.join(skillRoot, name, 'SKILL.md');
    if (fs.existsSync(file)) assert.equal(installed.includes(JSON.stringify(fs.realpathSync(file))), name !== 'experiment-queue', name);
  }
  assert.ok(installed.includes(initial));
  run('install.cjs');
  assert.equal(fs.readFileSync(config, 'utf8'), installed);
  run('uninstall.cjs');
  assert.equal(fs.readFileSync(config, 'utf8'), initial);
});

test('a reinstall retires its old exclusions and preserves explicit owner choices', () => {
  const { mergeSkills } = require('../../tools/install-skill-config.cjs');
  const keep = [{ path: 'mine', enabled: false }, { path: 'reenabled', enabled: true }];
  const current = [...keep, { path: 'now-listed', enabled: false }];
  const merged = mergeSkills(current, ['mine', 'reenabled', 'new'], ['reenabled', 'now-listed']);
  assert.deepEqual(merged, { value: [...keep, { path: 'new', enabled: false }], owned: ['new'] });
});
