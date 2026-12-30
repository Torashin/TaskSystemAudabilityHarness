'use strict';
// Installs made while the harness also held a library of skills and slash commands. Their records name skills
// that are gone, and their commands link points at a folder that is gone. Both must reinstall and uninstall.
// Run: node --test task-system/tests/test_older_install.js
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { spawnSync } = require('node:child_process');
const DIR = fs.mkdtempSync(path.join(os.tmpdir(), 'harness-older-'));
test.after(() => fs.rmSync(DIR, { recursive: true, force: true }));
const COPY = path.join(DIR, 'harness');
fs.cpSync(path.resolve(__dirname, '..', '..'), COPY, { recursive: true, filter: from => !/[\\/](\.git|state|generated|installation\.json|validation\.json|synced|\.trash)$/.test(from) });
const run = (home, tool, ...args) => {
  const result = spawnSync(process.execPath, [path.join(COPY, 'tools', tool), ...args], { env: { ...process.env, USERPROFILE: home, HOME: home }, encoding: 'utf8', windowsHide: true, timeout: 300000 });
  assert.equal(result.status, 0, result.stdout + result.stderr);
  return result;
};
const json = file => JSON.parse(fs.readFileSync(file, 'utf8'));
const edit = (file, change) => { const value = fs.existsSync(file) ? json(file) : {}; change(value); fs.writeFileSync(file, JSON.stringify(value)); };
const linked = file => Boolean(fs.lstatSync(file, { throwIfNoEntry: false }));
const OLD_FLAGS = ['--exclude-skills', 'api-design,source-command-plan'];
const HIDDEN = { plan: 'off', tdd: 'user-invocable-only', 'old-skill': 'name-only' };

/** Give an install at `base` what the older version left: both commands links, a library skill and the hidden names. */
function makeOlder(base, catalogs) {
  for (const provider of ['claude', 'codex']) {
    fs.symlinkSync(path.join(COPY, 'commands'), path.join(base, '.' + provider, 'commands'), 'junction');
    const gone = path.join(COPY, 'skills', 'python-patterns'), receipt = path.join(catalogs, '.' + provider + '-links.json');
    fs.symlinkSync(gone, path.join(catalogs, provider, 'python-patterns'), 'junction');
    fs.writeFileSync(receipt, JSON.stringify([...json(receipt), ['python-patterns', gone]]));
  }
  edit(path.join(base, '.claude/settings.json'), settings => { settings.skillOverrides = { ...HIDDEN, mine: 'off', plan: 'on' }; });
}
function assertCurrent(base, catalogs) {
  for (const provider of ['claude', 'codex']) {
    assert.equal(linked(path.join(base, '.' + provider, 'commands')), false, provider + ' commands link');
    assert.equal(linked(path.join(catalogs, provider, 'python-patterns')), false, provider + ' library skill');
    assert.ok(fs.existsSync(path.join(base, '.' + provider, 'skills/experiment-queue/SKILL.md')));
  }
  assert.deepEqual(json(path.join(base, '.claude/settings.json')).skillOverrides, { plan: 'on', mine: 'off' }, 'only the owner\'s choices stay');
}

test('an older isolated profile reinstalls with its old flags and uninstalls', () => {
  const home = path.join(DIR, 'isolated'), profile = path.join(home, '.agents/coding-harness'), catalogs = path.join(profile, 'harness-skill-catalog');
  run(home, 'install.cjs', '--isolated', '--home', home);
  makeOlder(profile, catalogs);
  edit(path.join(profile, 'harness-skill-visibility.json'), record => { record.claude = Object.keys(HIDDEN); });
  fs.writeFileSync(path.join(profile, 'harness-options.json'), JSON.stringify({ providers: ['claude', 'codex'], excludeSkills: ['api-design'], codexWithholdSynced: [], env: [], envOverrides: {}, outputStyleSet: false }));
  run(home, 'install.cjs', '--isolated', '--home', home, ...OLD_FLAGS);
  assertCurrent(profile, catalogs);
  assert.equal('excludeSkills' in json(path.join(profile, 'harness-options.json')), false);
  run(home, 'uninstall-profile.cjs', home);
  assert.equal(fs.existsSync(profile), false);
});

for (const reinstall of [true, false]) {
  test('an older system-wide install ' + (reinstall ? 'reinstalls and ' : '') + 'uninstalls, and gives back the commands folder it replaced', () => {
    const home = path.join(DIR, 'system-' + reinstall), record = path.join(home, '.agents/harness-installation.json'), catalogs = path.join(home, '.agents/harness-skill-catalog');
    run(home, 'install.cjs', '--home', home);
    makeOlder(home, catalogs);
    edit(record, value => { value.skillOverrides = Object.keys(HIDDEN); value.excludeSkills = ['api-design']; });
    const own = path.join(json(record).restore, '.claude/commands/mine.md');
    fs.mkdirSync(path.dirname(own), { recursive: true });
    fs.writeFileSync(own, 'mine\n');
    if (reinstall) {
      // Leaving Claude out keeps its hidden names on record, so a later install can still clear them.
      run(home, 'install.cjs', '--home', home, '--providers', 'codex');
      run(home, 'install.cjs', '--home', home, ...OLD_FLAGS);
      assertCurrent(home, catalogs);
      assert.deepEqual(json(record).skillOverrides, []);
    }
    run(home, 'uninstall.cjs', home);
    assert.equal(fs.readFileSync(path.join(home, '.claude/commands/mine.md'), 'utf8'), 'mine\n');
    assert.equal(linked(path.join(home, '.codex/commands')), false);
  });
}

test('a skill of the owner\'s own from the earliest layout stays through every later install', t => {
  const { skillCatalog } = require('../../tools/skill-catalogs.cjs'), top = fs.mkdtempSync(path.join(DIR, 'own-')), at = name => path.join(top, name);
  for (const dir of ['source/ours', 'mine', 'catalogs']) fs.mkdirSync(at(dir), { recursive: true });
  skillCatalog(at('source'), at('catalogs/claude'), [], [], [['mine', at('mine')]]);  // the first install finds it in the old layout
  for (let i = 0; i < 2; i++) skillCatalog(at('source'), at('catalogs/claude'));  // later ones no longer do
  assert.deepEqual(fs.readdirSync(at('catalogs/claude')).sort(), ['mine', 'ours']);
});

test('rendering drops the Codex copies of removed roles and keeps the owner\'s own', () => {
  const home = path.join(DIR, 'roles'), folder = path.join(COPY, 'generated', 'codex-agents');
  fs.mkdirSync(home);
  fs.mkdirSync(folder, { recursive: true });
  fs.writeFileSync(path.join(folder, 'planner.toml'), 'name = "planner"\ndescription = "Plans"\ndeveloper_instructions = "One\\nTwo"\n');
  fs.writeFileSync(path.join(folder, 'mine.toml'), 'name = "mine"\ndescription = "Mine"\nmodel = "sol"\ndeveloper_instructions = "One"\n');
  run(home, 'render.cjs');
  assert.deepEqual(fs.readdirSync(folder).sort(), ['mine.toml', 'plan-reviewer.toml']);
});
