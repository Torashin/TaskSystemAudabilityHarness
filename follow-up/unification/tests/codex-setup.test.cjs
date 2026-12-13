'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const os = require('node:os');
const { lib, git, project, json } = require('../drivers/materials.cjs');
const { prepare } = require('../drivers/codex.cjs');

test('both staged Codex profiles expose their installed hooks without starting a model', { timeout: 240000 }, async t => {
  const historical = json(path.join(project, 'kept-data/2026-12-04-runtime.json'));
  if (!fs.existsSync(path.join(historical.source, 'codex-code-mode-host.exe'))) {
    t.skip('Historical 26.1123.101703 missing. Matched inventory runs separately on its own pin.');
    return;
  }
  const gp = lib('gpt-profile'), profiles = lib('gpt-four-way-profile');
  const shared = json(path.join(project, 'kept-data/2026-12-04-freeze.json')).sharedProfile;
  const previous = process.env.FYLD_GPT_PROFILE, previousPath = process.env.PATH;
  t.after(() => {
    if (previous === undefined) delete process.env.FYLD_GPT_PROFILE;
    else process.env.FYLD_GPT_PROFILE = previous;
    process.env.PATH = previousPath;
  });
  process.env.FYLD_GPT_PROFILE = shared;
  const original = gp.location(), frozen = profiles.load(original);
  const base = fs.mkdtempSync(path.join(os.tmpdir(), 'unified-native-codex-')), profile = path.join(base, 'profile');
  fs.mkdirSync(profile);
  t.mock.method(gp, 'location', () => ({ ...original, root: base, profile }));
  const settings = lib('gpt-four-way-skills'), scratch = { ...original, root: base, profile };
  await settings.withHome(scratch, base, profile, client => client.call('config/value/write', {
    keyPath: 'skills.config', value: frozen.fundedSkillSetting, mergeStrategy: 'replace', filePath: path.join(profile, 'config.toml')
  }));
  t.mock.method(profiles, 'load', l => (l.four = { ...frozen }));
  for (const arm of ['candidate', 'deployed']) {
    const setup = await prepare({ base, arm, id: arm, tree: git('rev-parse', 'HEAD:harness'),
      workload: 'handoff', allowance: .30, runtime: lib('benchmark').runtime() });
    try {
      assert.equal(setup.s.roles.size, 0);
      assert.ok(fs.existsSync(path.join(profile, 'hooks.json')));
      assert.deepEqual(Object.keys(JSON.parse(fs.readFileSync(path.join(profile, 'hooks.json'))).hooks).sort(),
        ['PreToolUse', 'SessionStart', 'Stop', 'UserPromptSubmit']);
      const l = setup.s.location, opt = gp.options(l, base, arm, 'dry', false);
      const client = new gp.Client(opt.args, opt.spawn);
      try {
        await client.initialize();
        await settings.apply(client, l, arm);
        const loaded = (await client.call('skills/list', { cwds: [base], forceReload: true })).data[0].skills;
        const visible = loaded.filter(skill => skill.enabled && skill.scope !== 'system' && !skill.pluginId);
        assert.ok(lib('gpt-session').fourInventory(l, arm, visible).valid, arm + ' native inventory: ' + visible.length);
        const hooks = (await client.call('hooks/list', { cwds: [base] })).data[0];
        assert.equal(hooks.hooks.filter(h => h.enabled && h.trustStatus === 'trusted').length, 4);
      } finally { await client.close(); }
    } finally { clearTimeout(setup.s.timer); await setup.restore(); }
    assert.ok(!fs.existsSync(path.join(profile, 'AGENTS.md')));
    assert.ok(!fs.existsSync(path.join(base, 'trial.lock')));
  }
});

test('matched Codex inventory verifies all three Git trees in separate homes', async () => {
  const { native } = require('../matched/preflight.cjs');
  const { verifyFiles, binary } = require('../matched/runtime.cjs');
  verifyFiles(binary.source, binary.files);
  for (const ref of ['main','dev','candidate']) {
    const inventory = await native(git('rev-parse', ref + ':harness'), 'codex');
    assert.equal(inventory.hooks.length, 4);
    assert.ok(inventory.skills > 0);
  }
});
