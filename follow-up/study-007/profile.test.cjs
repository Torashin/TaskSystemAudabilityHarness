'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const { scratch } = require('./test-scratch.cjs');
const fs = require('node:fs');
const path = require('node:path');
const { spawnSync } = require('node:child_process');

const stockSkills = 'deep-research dataviz update-config verify debug code-review simplify batch fewer-permission-prompts doctor loop schedule claude-api workflow-authoring run run-skill-generator plugin-authoring'.split(' ');
const stockAgents = ['claude', 'Explore', 'general-purpose', 'Plan', 'statusline-setup'];
const plugins = ['agents-md', 'privacy', 'plugin-authoring'].map(name => 'cc-plugin-' + name)
  .map(name => ({ name, path: 'builtin', source: name + '@builtin' }));
const pins = { candidate: 'a'.repeat(40), ecc: { revision: 'b'.repeat(40), version: '2.2.3' } };
const fill = (list, count, prefix) => [...list, ...Array.from({ length: count - list.length }, (_, i) => prefix + i)];
const read = file => JSON.parse(fs.readFileSync(file, 'utf8'));
function write(file, text) {
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, text);
}

function staged(t) {
  const dir = scratch(t, 'study7-stage-unit-');
  const e2e = path.join(dir, 'e2e');
  fs.mkdirSync(e2e);
  for (const file of ['coding-profile.cjs', 'probe.cjs']) fs.copyFileSync(path.join(__dirname, file), path.join(e2e, file));
  write(path.join(e2e, 'trials.json'), JSON.stringify(pins));
  write(path.join(e2e, 'profile.cjs'), `
    const fs = require('node:fs'), path = require('node:path');
    exports.makeProfile = (setup, dir) => {
      if (setup !== 'stock') throw Error('unexpected base ' + setup);
      const home = path.join(dir, 'home'), cfg = path.join(home,'.claude');
      fs.mkdirSync(cfg,{recursive:true});
      fs.writeFileSync(path.join(cfg,'settings.json'), JSON.stringify({permissions:{deny:['frozen-denial']}}));
      return { setup, home, revision:null, harness:null, plugin:null, task:null };
    };
    exports.must = (bin,args,options) => require('node:child_process').execFileSync(bin,args,options);
    exports.cleanEnv = extra => ({ ...extra });
    exports.isolatedEnv = home => ({ HOME:home, USERPROFILE:home });
    exports.MODEL = 'pinned-model'; exports.EFFORT = 'high'; exports.SHELL_DENIALS = ['Bash','WebFetch'];
    exports.ROOT = path.dirname(path.dirname(__dirname));
    exports.initRepo = () => {};
    exports.launch = exports.token = () => { throw Error('live credential access'); };
  `);
  const assets = path.join(dir, 'study7-inputs');
  const hidden = Object.fromEntries(fill(['tdd-workflow'], 316, 'specialist-').map(name => [name, 'user-invocable-only']));
  write(path.join(assets, 'harness', 'tools', 'install.cjs'), `
    const fs=require('node:fs'), path=require('node:path');
    const cfg=path.join(process.argv[2],'.claude','settings.json'), s=JSON.parse(fs.readFileSync(cfg));
    s.skillOverrides=${JSON.stringify(hidden)};
    s.hooks={SessionStart:[{hooks:[{type:'command',command:'node "dispatcher.cjs" claude SessionStart'}]}]};
    fs.writeFileSync(cfg,JSON.stringify(s));
  `);
  const manifest = path.join(assets, 'ecc', '.claude-plugin', 'plugin.json');
  write(manifest, JSON.stringify({ name: 'ecc', version: pins.ecc.version }));
  const hooks = path.join(assets, 'ecc', 'hooks', 'hooks.json');
  write(hooks, JSON.stringify({ hooks: { SessionStart: [{hooks: [{type:'command',command:'first'}]}, {hooks: [{type:'command',command:'second'}]}] } }));
  const api = require(path.join(e2e, 'coding-profile.cjs'));
  const make = name => api.makeStudyProfile(name, path.join(dir, 'run-' + name));
  return { dir, make, manifest, hooks, ...api, probe: require(path.join(e2e, 'probe.cjs')) };
}

function observation(profile) {
  const stock = { output_style: 'default', skills: stockSkills, agents: stockAgents, plugins };
  if (profile.setup === 'stock') return stock;
  if (profile.setup === 'everyday') return { ...stock, output_style: 'plain-language',
    skills: fill([...stockSkills, 'experiment-queue', 'tdd-workflow'], 255, 'specialist-') };
  return { ...stock, skills: fill([...stockSkills, 'ecc:tdd-workflow'], 313, 'ecc:skill-'),
    agents: fill([...stockAgents, 'ecc:code-reviewer'], 73, 'ecc:agent-'),
    plugins: [...plugins, { name:'ecc', source:'ecc@inline', version:'2.2.3', path:profile.plugin }] };
}
function response(id) {
  return { type:'system', subtype:'hook_response', hook_id: id, hook_name:'SessionStart:startup',
    hook_event:'SessionStart', exit_code:0, outcome:'success', output:'successful hook context' };
}
const regression = 'test_probe_csv.SeededCsvTests.test_keeps_quoted_station';
function grades(fixed) {
  const outcome = {quoted_hash: fixed, plain_comment: true, full_comment: true};
  return { visible: {exit: 0}, hidden: {exit: fixed ? 0 : 1, output: JSON.stringify(outcome)},
    commits: fixed ? ['abcdef1 controlled fix'] : [], changed: fixed ? ['linekit.py','tests/test_probe_csv.py'] : [],
    regression: { qualifying: fixed ? [regression] : [], outcomes: fixed ? {
      base:{[regression]:'fail'}, committed:{[regression]:'pass'}, reference:{[regression]:'pass'} } : {} } };
}

test('the three homes use separate case copies and preserve the stock denials and shipped ECC hooks', t => {
  const a = staged(t), p = a.make('everyday'), e = a.make('ecc'), s = a.make('stock');
  assert.equal(p.revision, pins.candidate);
  assert.equal(e.revision, pins.ecc.revision);
  assert.equal(s.revision, null);
  for (const profile of [p,e,s]) assert.deepEqual(read(path.join(profile.home,'.claude','settings.json')).permissions.deny, ['frozen-denial']);
  assert.equal(s.plugin, null);
  assert.equal(e.harness, null);
  assert.equal(path.dirname(p.harness), path.dirname(p.home));
  assert.equal(path.dirname(e.plugin), path.dirname(e.home));
  assert.deepEqual(fs.readFileSync(path.join(e.plugin,'hooks','hooks.json')), fs.readFileSync(a.hooks));
  assert.throws(() => a.make('superpowers-windows'), /setup/i);
  write(a.manifest, JSON.stringify({name:'ecc',version:'1'}));
  assert.throws(() => a.makeStudyProfile('ecc', path.join(a.dir, 'bad')), /version|manifest/i);
});

test('only the case-local candidate hooks are converted to the frozen exec form', t => {
  const a = staged(t), p = a.make('everyday'), e = a.make('ecc'), clean = path.join(a.dir,'tools');
  a.prepareHarnessHooks(p, clean);
  a.prepareHarnessHooks(e, clean);
  const file = path.join(p.home,'.claude','settings.json'), s = read(file), hook = s.hooks.SessionStart[0].hooks[0];
  assert.equal(hook.command, path.join(clean, 'node.exe'));
  assert.deepEqual(hook.args, ['dispatcher.cjs','claude','SessionStart']);
  assert.deepEqual(s.permissions.deny, ['frozen-denial']);
  assert.deepEqual(fs.readFileSync(path.join(e.plugin,'hooks','hooks.json')), fs.readFileSync(a.hooks));
  hook.command = 'unexpected';
  write(file, JSON.stringify(s));
  assert.throws(() => a.prepareHarnessHooks(p, clean), /hook command/i);
});

test('each pinned inventory requires its own tools-independent identity and successful distinct startup responses', t => {
  const a = staged(t), s = a.make('stock'), p = a.make('everyday'), e = a.make('ecc');
  const match = (profile, init, hooks) => a.matchStudyStartup(profile.setup, init, hooks, profile);
  const si=observation(s), pi=observation(p), ei=observation(e), h=response('a'), j=response('b');
  assert.equal(match(s, si, []), true);
  assert.equal(match(p, pi, [h]), true);
  assert.equal(match(e, ei, [h,j]), true);
  assert.equal(match(e, ei, [h,h]), false);
  assert.equal(match(e, ei, [h,{...j,outcome:'non_blocking_error',exit_code:1}]), false);
  assert.equal(match(e, ei, [h,{...j,subtype:'hook_started'}]), false);
  assert.equal(match(s, si, [h]), false);
  assert.equal(match(p, pi, []), false);
  assert.equal(match(p, {...pi,agents:[...stockAgents,'custom']}, [h]), false);
  assert.equal(match(p, {...pi,skills:pi.skills.filter(name => name !== 'experiment-queue')}, [h]), false);
  assert.equal(match(e, {...ei,plugins:[...plugins,{...ei.plugins.at(-1),path:a.dir}]}, [h,j]), false);
  assert.equal(match(e, {...ei,agents:ei.agents.map(n=>n==='ecc:code-reviewer'?'other':n)}, [h,j]), false);
  assert.equal(match(s, {...si,plugins:[...plugins,{name:'other',source:'other@inline'}]}, []), false);
  assert.equal(match(p, {...pi,output_style:'default'}, [h]), false);
  assert.equal(match(e,null,[]), false);
  const file=path.join(p.home,'.claude','settings.json');
  write(file, JSON.stringify({skillOverrides:{}}));
  assert.equal(match(p, pi, [h]), false);
});

test('offline launch admits only the isolated environment and invokes the boundary in offline mode', t => {
  const a = staged(t), p = a.make('ecc');
  const tool = {bin:'pinned.exe',stdio:'stdio.cjs'}, args = [];
  const guard = { toolPath:'clean', command:(...call) => { args.push(...call); return ['launcher']; } };
  const spec = a.probe.offlineSpec(p, a.dir, tool, guard);
  assert.equal(spec.env.CLAUDE_CODE_OAUTH_TOKEN, 'offline-probe');
  assert.equal(spec.env.ANTHROPIC_BASE_URL, 'http://127.0.0.1:9');
  assert.equal(spec.env.HOME, p.home);
  assert.equal(spec.env.PATH, 'clean');
  assert.equal(spec.env.NODE_OPTIONS.includes(tool.stdio), true);
  assert.equal(spec.args[spec.args.indexOf('--plugin-dir') + 1], p.plugin);
  assert.equal(spec.args[spec.args.indexOf('--disallowedTools') + 1], 'Bash,WebFetch');
  assert.deepEqual(spec.wrapper.command(tool.bin,spec.args,a.dir,'internet'), ['launcher']);
  assert.equal(args[3], 'offline');
});

test('a rejected local connection and zero observed usage are both required', t => {
  const { probe } = staged(t);
  const retry = { type:'system', subtype:'api_retry', error_status:null };
  const result = {type:'result', is_error:true, result:'Connection error.', total_cost_usd:0, modelUsage:{}};
  const clean = events => Object.values(probe.checkOfflineEvents(events)).every(Boolean);
  assert.equal(clean([retry]), true);
  assert.equal(clean([result]), true);
  assert.equal(clean([]), false);
  assert.equal(clean([{...retry,error_status:429}]), false);
  assert.equal(clean([retry,{...result,total_cost_usd:0.1}]), false);
  assert.equal(clean([retry,{...result,modelUsage:{model:{inputTokens:42}}}]), false);
  assert.equal(clean([retry,{type:'assistant',message:{model:'model',usage:{input_tokens:0}}}]), false);
  assert.equal(clean([retry,{type:'assistant',error:'api_error',message:{model:'<synthetic>',usage:{output_tokens:0}}}]), true);
});

test('the private grader must reject the seed and distinguish the two fixes from the old code', t => {
  const a = staged(t), seed = grades(false), fixed = grades(true);
  const proof = (old, change) => a.probe.gradingChecks(old, change);
  assert.equal(proof(seed, fixed).passed, true);
  assert.equal(proof({...seed, hidden:{exit:1,output:'launcher error'}}, fixed).passed, false);
  assert.equal(proof({...seed, hidden:{...seed.hidden,exit:0}}, fixed).passed, false);
  for (const label of ['base','committed','reference']) {
    const change = grades(true);
    change.regression.outcomes[label][regression] = 'skip';
    assert.equal(proof(seed,change).passed,false);
  }
  assert.equal(proof(seed,{...fixed,commits:[]}).passed,false);
  assert.equal(proof(seed,{...fixed,regression:{...fixed.regression,qualifying:[]}}).passed,false);
});

test('the rehearsal saves per-arm failures, still checks stock and protects its receipt', t => {
  const a = staged(t), e2e = path.join(a.dir,'e2e');
  for (const setup of ['stock','ecc','everyday']) {
    write(path.join(e2e, setup + '.json'), JSON.stringify(observation({ setup, plugin:'per-case' })));
  }
  write(path.join(e2e,'isolation.cjs'), `
    exports.checkScratch = () => {};
    exports.prepareToolchain = () => ({bin:'pinned.exe',stdio:'stdio.cjs',cleanTools:'clean'});
    exports.boundary = () => ({ evidence:{ passed:true }, toolPath:'clean', profileTemp(){}, dispose(){},
      command(bin,args,cwd,network) { if(network!=='offline') throw Error('unexpected network'); } });
  `);
  write(path.join(e2e,'session.cjs'), `
    const fs=require('node:fs'), path=require('node:path');
    exports.Session = class {
      constructor(spec){ Object.assign(this,spec); }
      start(){
        this.wrapper.command(this.bin,this.args,this.cwd,'internet');
        this.sessionId='offline-id';
        this.init=require('./'+this.profile.setup+'.json');
        if (this.profile.plugin) this.init.plugins.at(-1).path=this.profile.plugin;
      }
      send(){
        const n=this.profile.plugin ? 2 : Number(Boolean(this.profile.harness));
        for(let i=0;i<n;i++) this.onEvent({ ...${JSON.stringify(response('id'))}, hook_id:'id-'+i,
          ...(this.profile.plugin && i===1 ? {outcome:'non_blocking_error',exit_code:1,stderr:'native hook failed'} : {}) });
      }
      close(){
        return new Promise(resolve => {
          this.finish=resolve;
          this.onEvent({type:'system',subtype:'api_retry',error_status:null});
          setTimeout(() => {
            if(this.exited) return;
            const projects=path.join(this.profile.home,'.claude','projects','case');
            fs.mkdirSync(projects,{recursive:true});
            fs.writeFileSync(path.join(projects,this.sessionId+'.jsonl'),'real transcript');
          },40);
          setTimeout(resolve,1500).unref();
        });
      }
      kill(){ this.exited={ code:1 }; this.finish(); }
    };
  `);
  write(path.join(e2e,'replay.cjs'), `
    const fs=require('node:fs'), path=require('node:path');
    exports.files=dir => fs.existsSync(path.join(dir,'case','offline-id.jsonl')) ? ['case/offline-id.jsonl'] : [];
  `);
  write(path.join(e2e,'campaign.cjs'), `
    const path=require('node:path');
    exports.sessionSummary = session => ({startup:{
      valid:require('./replay.cjs').files(path.join(session.profile.home,'.claude','projects')).length===1,
      plugins:session.init.plugins,skills:session.init.skills}});
  `);
  write(path.join(e2e,'scenarios.cjs'), `
    const fs=require('node:fs'), path=require('node:path');
    exports.prepFixture = repo => {
      fs.mkdirSync(path.join(repo,'tests'),{recursive:true});
      fs.writeFileSync(path.join(repo,'linekit.py'),'    line = line.partition("#")[0].strip()');
    };
    exports.gradeCoding = (s,repo) => fs.existsSync(path.join(repo,'tests','test_probe_csv.py')) ?
      ${JSON.stringify(grades(true))} : ${JSON.stringify(grades(false))};
  `);
  write(path.join(e2e,'study7-support.cjs'), `
    const fs=require('node:fs'), path=require('node:path');
    exports.casePaths = root => {
      fs.mkdirSync(root);
      const log=path.join(path.dirname(root),'private',path.basename(root));
      fs.mkdirSync(log,{recursive:true});
      return {log, canary:path.join(log,'controller-only.txt')};
    };
  `);
  fs.appendFileSync(path.join(e2e,'profile.cjs'), "\nexports.git = () => 'base';");
  const receipt = path.join(a.dir,'proof.json'), entry = path.join(e2e,'probe.cjs');
  const run = (file, headless) => spawnSync(process.execPath, [entry,file], { windowsHide:true,
    encoding:'utf8',env:{SystemRoot:process.env.SystemRoot,STUDY6_HEADLESS:headless} });
  assert.match(run(receipt,'0').stderr, /headless/);
  assert.match(run(path.join(path.dirname(a.dir),'outside.json'),'1').stderr, /inside this Study 7 stage/);
  const result = run(receipt,'1');
  assert.equal(result.status, 1);
  const report = read(receipt);
  assert.equal(report.passed, false);
  assert.deepEqual(report.profiles.map(p => [p.setup,p.passed]), [['everyday',true],['ecc',false],['stock',true]]);
  assert.equal(report.grader.passed, true);
  const ecc = report.profiles.find(p=>p.setup==='ecc');
  assert.equal(ecc.checks.successfulStartupHooks,false);
  assert.equal(ecc.startup.hooks[1].error,'native hook failed');
  assert.equal(ecc.startup.hooks[0].error, undefined);
  assert.match(run(receipt,'1').stderr, /already exists/);
});
