'use strict';
const fs = require('node:fs');
const path = require('node:path');
const assert = require('node:assert/strict');
const { project, lib, json, digest, stage, install } = require('./materials.cjs');

async function prepare({ base, id, arm, tree, runtime, workload, allowance }) {
  const gp = lib('gpt-profile'), profiles = lib('gpt-four-way-profile'), settings = lib('gpt-four-way-skills');
  const binary = json(path.join(project, 'kept-data/2026-12-04-runtime.json'));
  for (const [file, hash] of Object.entries(binary.files)) assert.equal(digest(path.join(binary.source, file)), hash, file);
  process.env.PATH = binary.source + path.delimiter + process.env.PATH;
  process.env.FYLD_GPT_PROFILE = json(path.join(project, 'kept-data/2026-12-04-freeze.json')).sharedProfile;
  const l = gp.location(), lock = path.join(l.root, 'trial.lock');
  const fd = fs.openSync(lock, 'wx'), original = gp.options;
  let active = false;
  async function restore() {
    gp.options = original;
    try {
      if (active) {
        profiles.activate(l, 'stock');
        await settings.restore(l);
      }
    } finally { fs.closeSync(fd); fs.unlinkSync(lock); }
  }
  try {
    const frozen = profiles.load(l);
    const src = path.join(base, id + '-source');
    const harness = stage(arm, src, tree);
    const load = name => require(path.join(runtime.e2e, name + '.cjs'));
    const profile = load('profile'), temp = profile.makeProfile('stock', path.join(base, id + '-install'));
    install(harness, temp.home, arm, profile);
    const home = temp.home, folder = path.join(home, '.codex'), skills = fs.realpathSync(path.join(home, '.agents/skills'));
    const selected = { home, folder, harness, skills, hooksSha256: digest(path.join(folder, 'hooks.json')),
      instructionsSha256: digest(path.join(folder, 'AGENTS.md')) };
    if (arm === 'candidate') {
      const guide = fs.realpathSync(path.join(skills, 'experiment-queue'));
      selected.catalog = { 'experiment-queue': guide };
      selected.skillHashes = { 'experiment-queue': digest(path.join(guide, 'SKILL.md')) };
      selected.skillSetting = await settings.withHome(l, home, folder, settings.readSkillSetting);
    } else {
      selected.catalog = Object.fromEntries(Object.keys(frozen.deployed.catalog).map(n => [n, fs.realpathSync(path.join(skills, n))]));
      selected.skillHashes = frozen.deployed.skillHashes;
    }
    l.four = { ...frozen, [arm]: selected };
    active = true;
    profiles.activate(l, arm);
    const client = new gp.Client(gp.common, { cwd: home, env: gp.environment(l) });
    let trusted;
    try {
      await client.initialize();
      const inventory = (await client.call('hooks/list', { cwds: [home] })).data[0];
      assert.deepEqual(inventory.errors, []);
      const hooks = json(path.join(folder, 'hooks.json')).hooks;
      assert.equal(inventory.hooks.length, 4);
      trusted = inventory.hooks.map(h => {
        const name = Object.keys(hooks).find(v => v.toLowerCase() === h.eventName.toLowerCase());
        assert.equal(h.command, hooks[name][0].hooks[0].command);
        assert.equal(path.resolve(h.sourcePath), path.join(l.profile, 'hooks.json'));
        assert.match(h.currentHash, /^sha256:[a-f0-9]{64}$/);
        return JSON.stringify(h.key) + '={trusted_hash=' + JSON.stringify(h.currentHash) + '}';
      });
    } finally { await client.close(); }
    gp.options = (loc, cwd, roleArm, ...rest) => {
      const opts = original(loc, cwd, roleArm, ...rest);
      if (roleArm !== 'stock') opts.args.push('-c', 'hooks.state={' + trusted.join(',') + '}');
      if (['public', 'research'].includes(workload)) {
        const i = opts.args.findIndex(v => v.startsWith('permissions.fyld={filesystem={'));
        assert(i >= 0);
        const python = JSON.stringify(path.dirname(runtime.tools.python).replaceAll('\\', '/'));
        opts.args[i] = opts.args[i].replace('},network=', ',' + python + '="read"},network=');
      }
      return opts;
    };
    const research = workload === 'research';
    const s = new (lib('gpt-decision').Scenario)(base, id, research ? 'research' : 'queue', arm, runtime, l, 0,
      { workload, ceiling: allowance, reserve: workload === 'ordinary75' ? .03 : .01 });
    return { s, harness, restore, roles: () => Object.fromEntries([...s.roles].map(([name,r]) => [name, {
      tokens: r.meter.tokens, requests: r.meter.requests, startup: r.startup, hook: r.hookPassed, error: r.error,
      interrupted: !!r.interrupted, complete: r.meter.requests > 0 && r.meter.exact && !r.unmetered.size && !r.interrupted && !r.error
    }])) };
  } catch (e) { await restore(); throw e; }
}
module.exports = { prepare };
