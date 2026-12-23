'use strict';
const fs = require('node:fs');
const path = require('node:path');
const assert = require('node:assert/strict');
const { execFileSync } = require('node:child_process');
const { findPython } = require('../../checks/python.cjs');
const { pinnedFixture } = require('./superpowers-fixture.cjs');

const read = file => fs.readFileSync(file, 'utf8');
const json = file => JSON.parse(read(file));

function catalog(home, folders) {
  const sources = new Set();
  const visited = new Set();
  function visit(dir) {
    const real = fs.realpathSync(dir);
    if (visited.has(real)) return;
    visited.add(real);
    const file = path.join(real, 'SKILL.md');
    if (fs.existsSync(file)) { sources.add(fs.realpathSync(file)); return; }
    for (const name of fs.readdirSync(real).filter(name => !name.startsWith('.'))) {
      const child = path.join(real, name);
      if (fs.statSync(child).isDirectory()) visit(child);
    }
  }
  for (const folder of folders) visit(path.join(home, folder, 'skills'));
  return [...sources];
}

function visibleClaude(home, settings) {
  const files = catalog(home, ['.claude']);
  const commands = path.join(home, '.claude/commands');
  for (const name of fs.readdirSync(commands).filter(name => name.endsWith('.md'))) files.push(path.join(commands, name));
  return files.filter(file => {
    const name = path.basename(file) === 'SKILL.md' ? path.basename(path.dirname(file)) : path.basename(file, '.md');
    const frontmatter = read(file).split(/^---\s*$/m)[1] || '';
    return !['off', 'user-invocable-only'].includes(settings.skillOverrides?.[name]) && !/^disable-model-invocation:\s*true\s*$/m.test(frontmatter);
  }).sort();
}

function visibleCodex(home) {
  const file = path.join(home, '.codex/config.toml');
  const reader = 'import json,sys,tomllib; print(json.dumps(tomllib.load(sys.stdin.buffer).get("skills",{}).get("config",[])))';
  const rows = JSON.parse(execFileSync(findPython(), ['-c', reader], { input: fs.readFileSync(file), windowsHide: true }));
  const disabled = new Set(rows.filter(row => row.enabled === false).map(row => row.path));
  return catalog(home, ['.agents', '.codex']).filter(file => !disabled.has(file)).sort();
}

function hooks(root, provider, registrations) {
  const events = ['PreToolUse', 'SessionStart', 'Stop', 'UserPromptSubmit'];
  assert.deepEqual(Object.keys(registrations).sort(), events, provider + ' hook events');
  const dispatcher = fs.realpathSync(path.join(root, 'tools/dispatch.cjs')).replaceAll('\\', '/');
  for (const event of events) {
    const groups = registrations[event];
    assert.equal(groups.length, 1, provider + ' ' + event);
    assert.equal(groups[0].matcher, '*');
    assert.equal(groups[0].hooks.length, 1);
    const [hook] = groups[0].hooks;
    assert.equal(hook.type, 'command');
    assert.equal(hook.command, 'node "' + dispatcher + '" ' + provider + ' ' + event);
  }
}

function checkInstalled(root, claudeHome, codexHome, plugin) {
  const rules = read(path.join(claudeHome, '.claude/CLAUDE.md'));
  assert.ok(rules.length > 0 && rules === read(path.join(codexHome, '.codex/AGENTS.md')), 'installed instruction files differ or are empty');
  const guide = fs.realpathSync(path.join(root, 'skills/experiment-queue/SKILL.md'));
  const expected = [guide];
  if (plugin) expected.push(fs.realpathSync(path.join(plugin, 'skills/using-superpowers/SKILL.md')));
  const settings = json(path.join(claudeHome, '.claude/settings.json'));
  for (const [home, dir] of [[claudeHome, '.claude'], [codexHome, '.codex'], [codexHome, '.agents']]) {
    assert.equal(fs.realpathSync(path.join(home, dir, 'skills/experiment-queue/SKILL.md')), guide, dir + ' queue guide');
  }
  const levels = ['low', 'medium', 'high'].map(level => fs.realpathSync(path.join(root, 'skills/effort-' + level + '/SKILL.md')));
  assert.deepEqual(visibleClaude(claudeHome, settings), [...expected.sort(), ...levels].sort(), 'Claude model-visible skill sources');
  assert.deepEqual(visibleCodex(codexHome), expected, 'Codex enabled skill sources');
  const native = json(path.join(codexHome, '.codex/hooks.json')).hooks;
  hooks(root, 'claude', settings.hooks);
  hooks(root, 'codex', native);
  for (const event of Object.keys(native)) {
    assert.equal(native[event][0].hooks[0].timeout, settings.hooks[event][0].hooks[0].timeout, event + ' hook timeout');
  }
}

function checkFresh(source, scratch, enabled) {
  const dir = path.join(scratch, enabled ? 'parity-on' : 'parity-off');
  const root = path.join(dir, 'harness'), home = path.join(dir, 'home');
  fs.cpSync(source, root, { recursive: true, filter: file => !['.git', 'state', 'generated', 'installation.json', 'validation.json'].includes(path.basename(file)) });
  const plugin = enabled && pinnedFixture(root, path.join(dir, 'plugin'));
  // The wizard's default: only the skill the task commands need, so both assistants should show exactly it.
  const args = [path.join(root, 'tools/install.cjs'), '--home', home, '--skills', 'experiment-queue'];
  if (enabled) args.push('--superpowers', plugin);
  execFileSync(process.execPath, args, { cwd: dir, env: { ...process.env, HOME: home, USERPROFILE: home }, windowsHide: true });
  checkInstalled(root, home, home, plugin);
}

module.exports = { checkFresh, checkInstalled };
