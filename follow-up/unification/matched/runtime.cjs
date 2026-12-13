'use strict';
const fs = require('node:fs');
const path = require('node:path');
const os = require('node:os');
const Module = require('node:module');
const assert = require('node:assert/strict');
const material = require('../drivers/materials.cjs');
const { digest, lib, project } = material;
const config = require('./environment.json');
const study = path.join(project, 'private/claude-day-benchmark/follow-up/study-008');
const assets = 'C:/tmp/h6/study8-slop-20261129-inputs';
const binary = { ...config.codex, source: path.join(os.homedir(), '.vscode/extensions', config.codex.directory) };

function verifyFiles(source, files) {
  for (const [name, hash] of Object.entries(files)) assert.equal(digest(path.join(source, name)), hash, name);
}

// Load frozen drivers with local dependencies. Leave the original 181 input hashes intact.
function adapter(name, replacements, expose = '') {
  const file = require.resolve('../drivers/' + name + '.cjs');
  const scope = new Module(file, module);
  scope.filename = file;
  scope.paths = Module._nodeModulePaths(path.dirname(file));
  const load = scope.require.bind(scope);
  scope.require = key => Object.hasOwn(replacements, key) ? replacements[key] : load(key);
  scope._compile(fs.readFileSync(file, 'utf8') + '\n' + expose, file);
  return scope.exports;
}

function installer(tree) {
  const options = material.git('show', tree + ':tools/install.cjs');
  return options.includes('options.home') ? 'candidate' : 'deployed';
}

async function prepare(request) {
  const { provider, tree, base, runtime } = request;
  const arm = tree===null ? 'stock' : installer(tree);
  const original = process.env.PATH, profileVar = process.env.FYLD_GPT_PROFILE;
  process.env.PATH = binary.source + path.delimiter + original;
  const reset = () => {
    process.env.PATH = original;
    if (profileVar === undefined) delete process.env.FYLD_GPT_PROFILE;
    else process.env.FYLD_GPT_PROFILE = profileVar;
  };
  try {
    const replacements = { ...material, stage: (_, dir) => material.stage('git', dir, tree) };
    let stockLocation;
    if (provider === 'codex') {
      const gp = lib('gpt-profile'), profiles = lib('gpt-four-way-profile');
      const root = path.join(base, 'native'), profile = path.join(root, 'profile');
      fs.mkdirSync(profile, { recursive: true });
      const shared = material.json(path.join(project, 'kept-data/2026-12-04-freeze.json')).sharedProfile;
      const location = { root, profile, plugin: path.join(root, 'disabled'), candidate: path.join(root, 'unused') };
      if (request.live) {
        // Only the dedicated benchmark login is eligible. No credentials enter the evidence directory.
        location.root = path.dirname(shared);
        location.profile = shared;
      }
      const { fundedSkillSetting } = material.json(path.join(material.history, 'four-way/profiles.json'));
      const frozen = { deployed: {}, candidate: { skillSetting: null }, fundedSkillSetting };
      if (request.live) {
        const settings = lib('gpt-four-way-skills');
        frozen.fundedSkillSetting = await settings.withHome(location, location.root, shared, settings.readSkillSetting);
      } else {
        await lib('gpt-four-way-skills').withHome(location, root, profile, client =>
          client.call('config/value/write', { keyPath: 'skills.config', value: fundedSkillSetting,
            mergeStrategy: 'replace', filePath: path.join(profile, 'config.toml') }));
      }
      if (arm==='stock') stockLocation={...location,four:frozen};
      replacements.install = (harness, home, role, profile) => {
        material.install(harness, home, role, profile);
        const skills = path.join(harness, 'skills');
        const names = fs.readdirSync(skills, { recursive: true }).map(n => n.replaceAll('\\', '/'))
          .filter(n => !n.startsWith('.') && n.endsWith('/SKILL.md'));
        frozen.deployed.skillHashes = Object.fromEntries(names.map(n => [n, digest(path.join(skills, n))]));
        frozen.deployed.catalog = Object.fromEntries(names.map(n => [n.split('/')[0], null]));
      };
      replacements.json = file => file.endsWith('2026-12-04-runtime.json') ? binary : material.json(file);
      replacements.lib = name => {
        if (name === 'gpt-profile') return new Proxy(gp, { get: (target, key) => key === 'location' ? () => location : target[key] });
        if (name === 'gpt-four-way-profile') return { ...profiles, load: () => frozen };
        return lib(name);
      };
    }
    const driver = adapter(provider, { './materials.cjs': replacements });
    const prepared = arm==='stock' ? require('./stock.cjs').prepareStock(request,stockLocation) :
      await driver.prepare({ ...request, arm, runtime });
    const restore = prepared.restore;
    let restoreOptions;
    if (provider==='codex') {
      // The frozen driver preserves junctions for an older fixture. That breaks
      // sibling imports through the installed task-system link on dev.
      const gp=lib('gpt-profile'), options=gp.options;
      gp.options=(...args)=>{
        const opt=options(...args);
        opt.args=opt.args.map(arg=>arg.startsWith('shell_environment_policy.set=') ?
          arg.replace('--preserve-symlinks --preserve-symlinks-main ','') : arg);
        return opt;
      };
      restoreOptions=()=>{gp.options=options;};
    }
    prepared.restore = async () => {
      restoreOptions?.();
      try { await restore(); } finally { reset(); }
    };
    return prepared;
  } catch (error) { reset(); throw error; }
}

module.exports = { config, binary, verifyFiles, study, assets, adapter, prepare, installer };
