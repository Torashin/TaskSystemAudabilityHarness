'use strict';
const fs = require('node:fs');
const path = require('node:path');
const { execFileSync, spawnSync } = require('node:child_process');
const assert = require('node:assert/strict');
const { lib, digest, stage, json, checkout } = require('../drivers/materials.cjs');
const { config, binary, verifyFiles, assets, study, prepare } = require('./runtime.cjs');
const { sha } = require('../drivers/one-turn.cjs');
const run = (exe, ...args) => execFileSync(exe, args, { encoding: 'utf8', windowsHide: true, timeout: 600000 }).trim();
const wsl = (...args) => run('wsl.exe', '--exec', ...args);
const linux = file => path.resolve(file).replaceAll('\\','/').replace(/^([A-Z]):/, (_, drive) => '/mnt/' + drive.toLowerCase());
const python = config.wsl + '/runner/.venv/bin/python';
const official = (...args) => wsl(python, '-B', linux(path.join(__dirname, 'public.py')), ...args);
const scratch = () => fs.mkdtempSync('C:/tmp/h6/match-');

function dependencies() {
  const { tools,e2e } = lib('benchmark').runtime();
  for (const [provider,profile] of [['claude',require(path.join(e2e,'profile.cjs'))],['codex',lib('gpt-profile')]]) {
    assert.equal(profile.MODEL,config.models[provider]);
    assert.equal(profile.EFFORT,config.effort);
  }
  assert.equal(digest(process.execPath), config.node);
  assert.equal(digest(tools.bin), config.claude);
  verifyFiles(binary.source, binary.files);
  assert.equal(run(path.join(binary.source, 'codex.exe'), '--version'), 'codex-cli ' + binary.version);
  assert.match(run(tools.bin, '--version'), /^2\.1\.332\b/);
  assert.equal(digest(path.join(assets, 'manifest.json')), config.manifest);
  assert.equal(digest(path.join(assets, 'controls.json')), config.controls);
  const manifest = json(path.join(assets, 'manifest.json'));
  for (const [name, files] of Object.entries(manifest.files)) verifyFiles(path.join(assets, name), files);
  assert.equal(digest(path.join(study, 'scbench-environment.yaml')), manifest.environment);
  for (const name of ['runner','catalog']) {
    const folder = config.wsl + '/' + name;
    assert.equal(wsl('git','-C',folder,'rev-parse','HEAD'), manifest[name]);
    assert.equal(wsl('git','-C',folder,'diff','HEAD','--name-only'), '');
  }
  for (const [file, expected] of [[python, config.python], [config.wsl + '/runner/uv.lock', config.lock]]) {
    assert.equal(wsl('sha256sum', file).split(' ')[0], expected);
  }
  assert.equal(wsl('docker','image','inspect','--format','{{.Id}}','slop-code:python3.12-scbench-pilot'), manifest.image);
  return { manifest: config.manifest, image: manifest.image, codex: binary.version, claude: '2.1.332' };
}

function fingerprint() {
  const files = fs.readdirSync(__dirname).filter(n => /\.(cjs|py|json)$/.test(n)).sort();
  const inputs = Object.fromEntries(files.map(n => [n, digest(path.join(__dirname, n))]));
  inputs.audit=digest(path.join(checkout,'tools/audit-matched.cjs'));
  const historical = require('../drivers/pin.cjs');
  const pinned = json(path.join(checkout, historical.relativePin)).sha256;
  assert.deepEqual(historical.inputs(), pinned, 'Historical fixture or driver drift');
  return sha(JSON.stringify({ inputs, pinned, os: require('node:os').release(), git: run('git','--version') }));
}

function smoke(builds, { target, suite } = {}) {
  const output = {};
  const tests = path.join(checkout, 'harness/task-system/tests');
  const profile = require(path.join(lib('benchmark').runtime().e2e, 'profile.cjs'));
  for (const [arm, build] of Object.entries(builds)) {
    const base = scratch(), cwd = stage('git', path.join(base, 'harness'), build.tree);
    const home = path.join(base, 'home');
    fs.mkdirSync(path.join(home, 'tmp'), { recursive: true });
    const env = profile.cleanEnv({ ...profile.isolatedEnv(home), PATH: binary.source + ';' + process.env.PATH });
    const check = (args, extra) => {
      const r = spawnSync(process.execPath, args, { cwd, env: { ...env, ...extra }, encoding: 'utf8',
        windowsHide: true, timeout: 1200000, maxBuffer: 32e6 });
      const log = r.stdout + r.stderr;
      fs.writeFileSync(path.join(base, path.basename(args.at(-1)).replaceAll('*','all') + '.log'), log);
      return { ok: r.status === 0, summary: log.split(/\r?\n/).filter(line =>
        /^(?:# (?:pass|fail|skipped|tests|duration_ms)|not ok)|contextBytes|# SKIP/.test(line)), error: r.error?.message };
    };
    const validation = check(['tools/validate.cjs']);
    const scenarios = check(['--test', path.join(tests, 'test_fast_scenarios.js')], { HARNESS_SMOKE_SOURCE: cwd });
    const bytes = scenarios.summary.filter(s => s.includes('contextBytes')).map(s => JSON.parse(s.slice(s.indexOf('{'))).total);
    if (arm === 'candidate' && !(bytes.length === 2 && bytes[0] <= 104 && bytes[1] <= 2154)) scenarios.ok = false;
    const checks = { validation, scenarios };
    if (suite) checks.suite = check(['--test', 'task-system/tests/*.js','scripts/hooks/tests/*.js']);
    if (target) {
      assert(/^test_[a-z0-9_]+\.js$/.test(target));
      const local = path.join(cwd,'task-system/tests',target);
      const staged = path.join(path.dirname(local),'matched-' + target);
      const source = path.join(tests,target);
      fs.copyFileSync(source,staged,fs.constants.COPYFILE_EXCL);
      checks.target = { ...check(['--test',staged]), sha256:digest(source), presentInBuild:fs.existsSync(local) };
    }
    output[arm] = { ...build, base, ...checks, ok: Object.values(checks).every(c => c.ok) };
  }
  return output;
}

async function native(tree, provider, runtime=require('../drivers/private-tools.cjs').privateRuntime(), base=scratch(),policy,marker) {
  const setup = await prepare({ base, provider, id: 'probe', tree, runtime, workload: 'median', allowance: .30 });
  const { s } = setup;
  clearTimeout(s.timer);
  try {
    if (provider === 'claude') {
      const dir = path.join(s.root, 'worker');
      const settings = fs.readdirSync(dir, { recursive: true }).find(n => n.endsWith('.claude\\settings.json'));
      const prefs = json(path.join(dir, settings));
      if (policy) {
        const profile=require(path.join(runtime.e2e,'profile.cjs'));
        const home=path.dirname(path.dirname(path.join(dir,settings)));
        fs.writeFileSync(path.join(home,marker),marker,{flag:'wx'});
        const spec=profile.launch({home},{minutes:5,budgetUsd:.30,bin:runtime.tools.bin});
        assert.equal(spec.env.CLAUDE_CODE_DISABLE_AUTO_MEMORY,'1');
        const input=['initialize','get_settings'].map(subtype=>JSON.stringify({
          type:'control_request',request_id:subtype,request:{subtype}})).join('\n')+'\n';
        const output=execFileSync(spec.bin,spec.args,{input,cwd:base,env:spec.env,windowsHide:true,timeout:30000,encoding:'utf8'});
        const replies=Object.fromEntries(output.trim().split(/\r?\n/).map(JSON.parse)
          .filter(r=>r.type==='control_response').map(r=>[r.response.request_id,r.response.response]));
        assert(replies.initialize.account.tokenSource && replies.initialize.current_permission_mode==='auto');
        assert.equal(replies.initialize.claude_code_version,'2.1.332');
        assert.equal(replies.get_settings.effective.autoMemoryEnabled,false);
        policy.verified.push(replies.initialize.pid);
      }
      if (tree===null) {
        assert(!prefs.hooks && !fs.existsSync(path.join(dir,'home/.claude/CLAUDE.md')));
        return {settings:digest(path.join(dir,settings)),hooks:[],skills:0};
      }
      assert.equal(Object.keys(prefs.hooks).length, 4);
      return { ...(policy&&{home:path.join(dir,'home')}), settings: digest(path.join(dir, settings)), hooks: Object.keys(prefs.hooks) };
    }
    const gp = lib('gpt-profile'), l = s.location, arm = s.arm;
    const opt = gp.options(l, base, arm, 'dry', false);
    let queueStatus;
    if (tree!==null) {
      const policy=opt.args.find(arg=>arg.startsWith('shell_environment_policy.set='));
      const options=JSON.parse(/NODE_OPTIONS=("(?:\\.|[^"\\])*")/.exec(policy)[1]);
      assert.match(options,/--require=.*gpt-research-identity\.cjs/);
      const home=l.four[arm].home;
      const cwd=scratch();
      run('git','-C',cwd,'init','-q');
      execFileSync(process.execPath,[path.join(home,'.claude/task-system/task.js'),'queue','status','--full'],{
        cwd,windowsHide:true,timeout:15000,env:{...opt.spawn.env,NODE_OPTIONS:options,CODEX_THREAD_ID:'preflight'}
      });
      queueStatus='passed';
    }
    const client = new gp.Client(opt.args, opt.spawn);
    try {
      await client.initialize();
      await lib('gpt-four-way-skills').apply(client, l, arm);
      if (policy) {
        fs.writeFileSync(path.join(l.profile,marker),marker,{flag:'wx'});
        const thread=await client.call('thread/start',{cwd:base,model:config.models.codex,modelProvider:'openai',
          approvalPolicy:'never',permissions:'fyld',ephemeral:true,allowProviderModelFallback:false});
        assert.deepEqual(thread.instructionSources.map(n=>path.resolve(n)),[path.join(l.profile,'AGENTS.md')]);
        assert.equal(thread.model,config.models.codex);
        assert.equal(thread.reasoningEffort,config.effort);
      }
      const loaded = (await client.call('skills/list', { cwds: [base], forceReload: true })).data[0];
      const visible = loaded.skills.filter(skill => skill.enabled && skill.scope !== 'system' && !skill.pluginId);
      const inventory = lib('gpt-session').fourInventory(l, arm, visible);
      assert(inventory.valid, 'Unexpected skills ' + visible.length);
      const hooks = (await client.call('hooks/list', { cwds: [base] })).data[0];
      assert.equal(hooks.hooks.filter(h => h.enabled && h.trustStatus === 'trusted').length, tree===null ? 0 : 4);
      return { ...(policy&&{home:l.profile}), hooks: hooks.hooks.map(h => h.eventName), skills: visible.length, instructions: l.four[arm]?.instructionsSha256,queueStatus };
    } finally { await client.close(); }
  } finally { await setup.restore(); }
}
module.exports = { dependencies, fingerprint, smoke, native, official, linux, scratch };
