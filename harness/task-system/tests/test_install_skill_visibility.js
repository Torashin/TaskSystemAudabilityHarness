'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { spawnSync } = require('node:child_process');

test('fresh install enables every installed harness skill in the native Codex config and keeps custom settings', t => {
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
  const profile = JSON.parse(fs.readFileSync(path.join(source, 'core/skills.json')));
  for (const name of profile.stockSkills.filter(n => !profile.listed.includes(n))) {
    for (const rel of ['skills/' + name + '/SKILL.md', 'commands/' + name + '.md']) {
      if (fs.existsSync(path.join(source, rel))) assert.match(fs.readFileSync(path.join(home, '.claude', rel), 'utf8'), /^disable-model-invocation: true$/m, rel);
    }
  }
  assert.equal(fs.realpathSync(path.join(home, '.claude/skills/experiment-queue')), fs.realpathSync(path.join(source, 'skills/experiment-queue')));
  for (const level of ['low', 'medium', 'high']) {
    assert.match(fs.readFileSync(path.join(home, '.claude/skills/effort-' + level + '/SKILL.md'), 'utf8'), new RegExp('^effort: ' + level + '$', 'm'));
    assert.equal(fs.existsSync(path.join(home, '.codex/skills/effort-' + level)), false, 'Codex cannot use effort-' + level);
  }
  const skillRoot = path.join(source, 'skills');
  for (const name of fs.readdirSync(skillRoot)) {
    const file = path.join(skillRoot, name, 'SKILL.md');
    if (fs.existsSync(file)) assert.equal(installed.includes('path = ' + JSON.stringify(fs.realpathSync(file)) + '\nenabled = false'), false, name);
  }
  assert.ok(installed.includes(initial));
  run('install.cjs');
  assert.equal(fs.readFileSync(config, 'utf8'), installed);
  const local = path.join(home, '.claude/skills/local-only/SKILL.md');
  fs.mkdirSync(path.dirname(local));
  fs.writeFileSync(local, '# Mine\n');
  const ownCommand = path.join(home, '.claude/commands/local.md');
  fs.writeFileSync(ownCommand, '---\ndescription: My command\n---\n');
  const command = path.join(source, 'commands/plan.md');
  const updated = fs.readFileSync(command, 'utf8') + '\nUpdated instructions.\n';
  fs.writeFileSync(command + '.new', updated);
  fs.renameSync(command + '.new', command);
  assert.equal(fs.readFileSync(path.join(home, '.claude/commands/plan.md'), 'utf8'), updated);
  run('install.cjs');
  assert.equal(fs.readFileSync(local, 'utf8'), '# Mine\n');
  assert.ok(fs.existsSync(ownCommand));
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

test('installed and left-out skills and commands map to Claude overrides and the Codex listing', t => {
  const visibility = require('../../tools/skill-visibility.cjs');
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'harness-tiers-'));
  t.after(() => fs.rmSync(root, { recursive: true, force: true }));
  for (const name of ['queue', 'brief', 'niche', 'source-command-gone', 'source-command-kept', 'stock']) {
    fs.mkdirSync(path.join(root, 'skills', name), { recursive: true });
    fs.writeFileSync(path.join(root, 'skills', name, 'SKILL.md'), '');
  }
  fs.mkdirSync(path.join(root, 'commands'), { recursive: true });
  for (const name of ['gone', 'kept']) fs.writeFileSync(path.join(root, 'commands', name + '.md'), '');
  fs.mkdirSync(path.join(root, 'core'));
  fs.writeFileSync(path.join(root, 'core', 'skills.json'), JSON.stringify({ listed: ['queue'], stockSkills: ['stock'] }));
  const exclude = ['niche', 'source-command-gone'];
  assert.deepEqual(visibility.wantedOverrides(root, exclude), { gone: 'off', kept: 'user-invocable-only' });
  assert.deepEqual(visibility.codexListed(root, exclude).sort(), ['brief', 'queue', 'source-command-kept', 'stock']);
  // An owner's own choice survives; a value the last install set for a name it no longer wants goes.
  const merged = visibility.mergeOverrides({ mine: 'off', niche: 'on', old: 'user-invocable-only' }, ['old', 'niche'], { niche: 'user-invocable-only' });
  assert.deepEqual(merged, { mine: 'off', niche: 'on' });
});

test('a dedicated home hides a second harness discovered in the operating-system account', async t => {
  const { installerConfig } = require('../../tools/install-skill-config.cjs');
  const work = fs.mkdtempSync(path.join(os.tmpdir(), 'harness-account-'));
  t.after(() => fs.rmSync(work, { recursive: true, force: true }));
  const account = path.join(work, 'account'), home = path.join(work, 'profile');
  const host = path.join(work, 'host-harness'), candidate = path.join(work, 'candidate');
  for (const [profile, source] of [[account, host], [home, candidate]]) {
    for (const rel of ['core/policy.json', 'tools/dispatch.cjs', 'task-system/task.js', 'skills/experiment-queue/SKILL.md']) {
      const file = path.join(source, rel);
      fs.mkdirSync(path.dirname(file), { recursive: true });
      fs.writeFileSync(file, '');
    }
    fs.mkdirSync(path.join(profile, '.agents'), { recursive: true });
    fs.symlinkSync(path.join(source, 'skills'), path.join(profile, '.agents/skills'), 'junction');
  }
  t.mock.method(os, 'userInfo', () => ({ homedir: account }));
  const result = await installerConfig(home, '', ['experiment-queue'], []);
  const hostQueue = fs.realpathSync(path.join(host, 'skills/experiment-queue/SKILL.md'));
  assert.deepEqual(result.owned, [hostQueue]);

  const plugin = path.join(work, 'plugin/skills/using-superpowers');
  fs.mkdirSync(plugin, { recursive: true });
  fs.writeFileSync(path.join(plugin, 'SKILL.md'), '');
  const system = path.join(host, 'skills/.system/native');
  fs.mkdirSync(system, { recursive: true });
  fs.writeFileSync(path.join(system, 'SKILL.md'), '');
  function enablePlugin(profile, source) {
    const catalog = path.join(profile, 'harness-skill-catalog/codex');
    require('../../tools/skill-catalogs.cjs').skillCatalog(path.join(source, 'skills'), catalog, [['using-superpowers', plugin]]);
    const link = path.join(profile, '.agents/skills');
    fs.unlinkSync(link);
    fs.symlinkSync(catalog, link, 'junction');
    return catalog;
  }
  const catalog = enablePlugin(account, host);
  fs.mkdirSync(path.join(catalog, 'personal'));
  fs.writeFileSync(path.join(catalog, 'personal/SKILL.md'), '');
  const pluginFile = fs.realpathSync(path.join(plugin, 'SKILL.md'));
  const candidateSkills = path.join(candidate, 'skills');
  const off = await installerConfig(home, '', ['experiment-queue'], [], candidateSkills);
  assert.deepEqual(off.owned, [hostQueue, pluginFile].sort());
  enablePlugin(home, candidate);
  const on = await installerConfig(home, '', ['experiment-queue'], [], candidateSkills);
  assert.deepEqual(on.owned, [hostQueue]);
});
