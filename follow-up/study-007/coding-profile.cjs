'use strict';
const fs = require('node:fs');
const path = require('node:path');

// The inventories come from the 2.1.332 first-request observations in results/profiles.json.
const agents = ['claude', 'Explore', 'general-purpose', 'Plan', 'statusline-setup'];
const skills = 'deep-research dataviz update-config verify debug code-review simplify batch fewer-permission-prompts doctor loop schedule claude-api workflow-authoring run run-skill-generator plugin-authoring'.split(' ');
const plugins = ['cc-plugin-agents-md', 'cc-plugin-privacy', 'cc-plugin-plugin-authoring'];
const settingsFile = profile => path.join(profile.home, '.claude', 'settings.json');
const read = file => JSON.parse(fs.readFileSync(file, 'utf8'));

function makeStudyProfile(setup, dir) {
  const { makeProfile, cleanEnv, must } = require('./profile.cjs');
  if (!['stock', 'everyday', 'ecc'].includes(setup)) throw new Error('Unknown Study 7 setup ' + setup);
  const stock = makeProfile('stock', dir);
  if (setup === 'stock') return stock;
  const pins = require('./trials.json');
  const asset = setup === 'everyday' ? 'harness' : 'ecc';
  const local = path.join(dir, asset);
  fs.cpSync(path.join(__dirname, '..', 'study7-inputs', asset), local,
    { recursive: true, force: false, errorOnExist: true, verbatimSymlinks: true });
  if (setup === 'ecc') {
    const manifest = read(path.join(local, '.claude-plugin', 'plugin.json'));
    if (manifest.name !== 'ecc' || manifest.version !== pins.ecc.version) throw new Error('ECC plugin manifest differs from the pin');
    return { ...stock, setup, plugin: local, revision: pins.ecc.revision };
  }
  const { home } = stock;
  must(process.execPath, [path.join(local, 'tools', 'install.cjs'), home, path.join(dir, 'installation.json')],
    { env: cleanEnv({ HOME: home, USERPROFILE: home }) });
  return { ...stock, setup, harness: local, task: path.join(local, 'task-system', 'task.js'), revision: pins.candidate };
}

// The contained runner executes the existing dispatcher directly, with the same arguments as its shell form.
function prepareHarnessHooks(profile, cleanTools) {
  if (!profile.harness) return;
  const file = settingsFile(profile);
  const settings = read(file);
  for (const group of Object.values(settings.hooks).flat()) {
    for (const hook of group.hooks.filter(item => item.type === 'command')) {
      const parsed = /^node "([^"]+)" (claude) (\w+)$/.exec(hook.command);
      if (!parsed) throw new Error('Unexpected archived hook command ' + hook.command);
      Object.assign(hook, { command: path.join(cleanTools, 'node.exe'), args: parsed.slice(1) });
    }
  }
  fs.writeFileSync(file, JSON.stringify(settings, null, 2) + '\n');
}

function everydayOverrides(profile) {
  const overrides = read(settingsFile(profile)).skillOverrides || {};
  const entries = Object.entries(overrides);
  return entries.length === 316 && entries.every(([, value]) => value === 'user-invocable-only') &&
    overrides['tdd-workflow'] === 'user-invocable-only' &&
    ['experiment-queue', ...skills].every(name => !Object.hasOwn(overrides, name));
}

function studyStartupChecks(setup, init, hooks, profile) {
  if (!init || profile?.setup !== setup || !['stock', 'ecc', 'everyday'].includes(setup) ||
      ![init.skills, init.agents, init.plugins, hooks].every(Array.isArray)) return { observedInit: false };
  const ecc = setup === 'ecc', everyday = setup === 'everyday', pins = require('./trials.json');
  const receipts = hooks.filter(h => h.subtype === 'hook_response' && h.hook_event === 'SessionStart' && h.hook_name === 'SessionStart:startup');
  const expected = ecc ? 2 : everyday ? 1 : 0;
  const requiredSkills = ecc ? ['ecc:tdd-workflow'] : everyday ? ['experiment-queue', 'tdd-workflow'] : [];
  const external = init.plugins.filter(p => p.path !== 'builtin');
  const plugin = external[0];
  return {
    revision: profile.revision === (ecc ? pins.ecc.revision : everyday ? pins.candidate : null),
    outputStyle: init.output_style === (everyday ? 'plain-language' : 'default'),
    builtins: init.plugins.length === plugins.length + Number(ecc) && plugins.every(name =>
      init.plugins.some(p => p.name === name && p.path === 'builtin' && p.source === name + '@builtin')),
    plugin: ecc ? external.length === 1 && plugin.name === 'ecc' && plugin.version === pins.ecc.version &&
      plugin.source === 'ecc@inline' && typeof plugin.path === 'string' && plugin.path === profile.plugin : external.length === 0,
    skills: init.skills.length === (ecc ? 313 : everyday ? 255 : skills.length) &&
      [...skills, ...requiredSkills].every(name => init.skills.includes(name)) && init.skills.includes('experiment-queue') === everyday,
    agents: init.agents.length === (ecc ? 73 : agents.length) && agents.every(name => init.agents.includes(name)) &&
      (!ecc || init.agents.includes('ecc:code-reviewer')),
    skillVisibility: !everyday || everydayOverrides(profile),
    successfulStartupHooks: receipts.length === expected && receipts.every(h => h.type === 'system' && h.exit_code === 0 &&
      h.outcome === 'success' && typeof h.hook_id === 'string' && h.hook_id.length > 0) &&
      new Set(receipts.map(h => h.hook_id)).size === expected && (setup !== 'stock' || hooks.length === 0),
  };
}

function matchStudyStartup(setup, init, hooks, profile) {
  return Object.values(studyStartupChecks(setup, init, hooks, profile)).every(Boolean);
}

module.exports = { makeStudyProfile, matchStudyStartup, prepareHarnessHooks, studyStartupChecks };
