'use strict';
const startedAt = Date.now();
const fs = require('node:fs');
const path = require('node:path');
const { parseArgs } = require('node:util');
const { execFileSync } = require('node:child_process');
const assert = require('node:assert/strict');
const { checkout, lib } = require('../drivers/materials.cjs');
const { config } = require('./runtime.cjs');
const { resolve, schedule, estimate } = require('./matrix.cjs');
const { dependencies, fingerprint, smoke, native, scratch, official } = require('./preflight.cjs');
const { campaign, campaignClock, store, writeReport, review, checkpoint, restore } = require('./live.cjs');
const { owner, acquire } = require('./checkpoints.cjs');
const { progress,closure } = require('./dashboard.cjs');
const { clock, watch } = require('./deadline.cjs');
const { amendment,blocks }=require('./interruption.cjs');

const strings = ['base','candidate','fixture','control','target','name','usd','luna-usd','prediction','failure','reviewer'];
const flags = ['dry','simulate','live','reverse','suite','headless','official','stock','first'];
function parse(args) {
  const { positionals, values } = parseArgs({args,allowPositionals:true,options:Object.fromEntries([
    ...strings.map(k=>[k,{type:'string'}]),...flags.map(k=>[k,{type:'boolean'}])])});
  const [kind] = positionals;
  assert(positionals.length === 1 && ['calibration','quick','full','preflight','replay','controls','report','status','resume'].includes(kind),'Unknown benchmark command');
  if (['status','resume'].includes(kind)) assert(values.name && Object.keys(values).length===1,'Supply only --name');
  assert(!incompatible(kind,values),'Option incompatible with command');
  assert(!values.first || (kind==='quick' && !values.base && !values.candidate),'First pair uses dev and candidate');
  assert(!values.stock || (kind==='quick' && !values.base && !values.candidate),'Stock pilot uses dev and candidate');
  assert([values.dry,values.simulate,values.live].filter(Boolean).length<=1,'Choose one execution mode');
  if (kind==='calibration') {
    assert(Object.keys(values).every(k=>['live','simulate','dry','headless'].includes(k)));
    Object.assign(values,{name:'parallel115a',usd:'2.52','luna-usd':'0.72',
      prediction:'Greater width reduces wall time for four equally accepted median cases.',
      failure:'Lost evidence, unequal delivery, absent overlap or no time saving.'});
  }
  assert(!values.live || ['calibration','quick','full'].includes(kind));
  if (values.live) {
    assert(values.name && values.prediction && values.failure,'Supply campaign name, prediction and falsifier');
    assert(+values.usd>0 && Number.isFinite(+values.usd) && +values['luna-usd']>0 && +values['luna-usd']<=+values.usd,'Specify approved total and Luna caps');
    if (kind==='full') assert(values.reviewer,'Record who independently approved the unused maintenance fixture');
  }
  return { kind, values };
}

function incompatible(kind,options) {
  return (options.base && kind!=='quick') || (options.official && kind!=='replay') || (kind==='report' && !options.name);
}

async function preflight(builds,pilot=false) {
  const result = { environment:dependencies(), pin:fingerprint(), grader:official('probe'), installations:{} };
  if (pilot) {
    const finish=require('./resources.cjs').monitor(4);
    try {result.installations=await require('./calibration.cjs').startup(builds);}
    catch (error) {await finish().catch(e=>console.error(e.message));throw error;}
    result.samples=await finish();
    return result;
  }
  for (const [arm,{tree}] of Object.entries(builds)) {
    result.installations[arm] = {};
    for (const provider of ['codex','claude']) result.installations[arm][provider] = await native(tree,provider);
  }
  return result;
}

async function reopen(name,resume,root) {
  let storage=store(null,name,root);
  const current=owner(storage);
  if (current?.alive) {
    assert(!resume,'Active campaign lock held by PID '+current.pid);
    const result=review(name,storage);
    for (const row of result.rows) if (row.status==='interrupted') {
      row.status='running';
      result.stopReason=null;
    }
    return progress(result);
  }
  const release=acquire(storage);
  let plan,result;
  try {
    plan=storage.read('plan.json');
    assert.equal(plan.name,name,'Use report for historical plans');
    storage=store(plan.command,name,root);
    result=checkpoint(plan,storage,restore(plan,storage));
  } finally { release(); }
  const closed=closure(storage);
  const state=progress(result,closed);
  if (closed || fs.existsSync(storage.file('stop.json')) || !resume || !state.outstanding.length || state.interrupted.length || result.rows.some(r=>r.status!=='unattempted' && blocks(r)) ||
      require('./parallel.cjs').pilotHold(plan,result.continuation,result.rows.filter(r=>r.status!=='unattempted'))) return state;
  if (plan.execution==='simulation') return progress(await campaign(plan,name,storage.reports,storage));
  const launch=parse(plan.args);
  assert(launch.values.live && launch.values.name===name && launch.kind===plan.kind && !launch.values.headless);
  assert.equal(fingerprint(),amendment(storage)?.runner || plan.pin,'Runner drift');
  return main(plan.args);
}

function frozenBuilds(current,saved) {
  for (const [arm,build] of Object.entries(current)) {
    const original=saved[arm];
    assert.equal(build.ref,original.ref);
    assert.equal(build.tree,original.tree,'Product tree changed');
    assert.deepEqual({...resolve(original.commit),ref:build.ref},original,'Frozen product unavailable');
  }
  return saved;
}

async function main(args) {
  const {kind,values:v} = parse(args);
  if (kind==='status' || kind==='resume') {
    const state=await reopen(v.name,kind==='resume');
    if (state) console.log(JSON.stringify({name:v.name,...state},null,2));
    return;
  }
  if (kind==='controls') return console.log(official('controls'));
  if (kind==='report') {
    const output = scratch(), result = review(v.name);
    writeReport(output,result);
    return console.log(JSON.stringify({output,recommendation:result.recommendation}));
  }
  if (kind==='replay') {
    const result = require('./replay.cjs').replay();
    if (v.official) result.official = official('replay');
    const file = path.join(scratch(),'december.json');
    fs.writeFileSync(file,JSON.stringify(result,null,2));
    return console.log(JSON.stringify({file, totals:result.totals, starts:result.starts.length, unattempted:result.unattempted},null,2));
  }
  const rows = kind==='preflight' ? null : schedule(kind,v);
  const command = 'node follow-up/unification/matched/compare.cjs '+args.filter(a=>a!=='--headless').map(a=>JSON.stringify(a)).join(' ');
  let timing;
  if (kind!=='preflight' && !v.dry && !v.simulate) {
    timing = v.live ? campaignClock(kind,startedAt,store(command,v.name)) : clock(kind,startedAt);
    watch(timing.deadline-30000);
  }
  const builds = kind==='calibration'?require('./calibration.cjs').products():v.stock ? {stock:{ref:'native',commit:null,tree:null},candidate:resolve('candidate'),deployed:resolve('dev')} :
    kind==='quick' && !v.first ? { base:resolve(v.base || 'dev'), candidate:resolve(v.candidate || 'candidate') } :
    { ...(kind==='preflight' ? {main:resolve('main')} : {}),dev:resolve('dev'),candidate:resolve(v.candidate || 'candidate') };
  if (kind==='preflight') return console.log(JSON.stringify(await preflight(builds),null,2));
  const execution = v.live ? 'live' : v.simulate ? 'simulation' : v.dry ? 'dry' : 'offline';
  const plan = { kind,execution,builds,environment:config,estimate:estimate(rows),rows };
  plan.versions={codex:config.codex.version,claude:'2.1.332'};
  if (kind==='calibration') Object.assign(plan,require('./calibration.cjs').protocol(rows,v));
  if (v.simulate || kind==='calibration') plan.pin=fingerprint();
  if (timing) plan.clock = timing;
  if (v.dry) return console.log(JSON.stringify(plan,null,2));
  let storage,release;
  if (v.live) {
    Object.assign(plan,{name:v.name,args:args.filter(a=>a!=='--headless'),pin:fingerprint(),
      usd:+v.usd,lunaUSD:+v['luna-usd'],prediction:v.prediction,failure:v.failure,reviewer:v.reviewer || null,command});
    storage=store(command,v.name);
    release=acquire(storage);
    try {
      const change=amendment(storage);
      if (kind==='calibration') assert(!change,'No calibration exceptions');
      if (change) {
        assert.equal(plan.pin,change.runner,'Continuation drift');
        plan.pin=change.original;
        plan.builds=frozenBuilds(builds,storage.read('plan.json').builds);
      }
      scorePlan(plan,storage);
    } catch (error) { release(); throw error; }
    if (!v.headless) release();
    const launcher = lib('benchmark').runtime().tools.launcher;
    if (!v.headless) return execFileSync(launcher,['headless','','',checkout,process.execPath,__filename,...args,'--headless'],
      {stdio:'inherit',windowsHide:true});
    assert.equal(execFileSync(launcher,['proof'],{encoding:'utf8',windowsHide:true}).trim(),'non-interactive');
    assert.equal(new Set(Object.values(builds).map(b=>b.tree)).size,Object.keys(builds).length,'Comparison arms must differ');
  }
  try { return await execute(plan,v,command,storage); }
  finally { if (v.headless && release) release(); }
}

async function execute(plan,v,command,storage) {
  const {execution,builds,kind}=plan;
  const output = scratch();
  const save = (file,data) => fs.writeFileSync(path.join(output,file),JSON.stringify(data,null,2)+'\n');
  console.log(JSON.stringify({output,execution,estimate:plan.estimate}));
  const change=v.live && amendment(storage);
  if (change) {
    const checks=storage.read(change.checks);
    assert(checks.dev.ok && checks.candidate.ok);
    const previous=storage.read(change.preflight);
    assert.equal(previous.pin,plan.pin);
    const current=await preflight(builds);
    assert.equal(current.pin,change.runner);
    assert.deepEqual(current.environment,previous.environment);
    storage.save('preflight-'+startedAt+'.json',current);
  } else if (!v.simulate) {
    const checks = smoke(Object.fromEntries(Object.entries(builds).filter(([arm])=>arm!=='stock')),
      { target:v.target, suite:kind==='full' || v.suite });
    save('offline.json',checks);
    if (v.live) storage.save('checks-'+startedAt+'.json',checks);
    console.log(JSON.stringify(checks,null,2));
    if (!Object.values(checks).every(result=>result.ok)) { process.exitCode=1; return; }
    if (kind==='full' || kind==='calibration' || v.live) {
      const report = await preflight(builds,kind==='calibration');
      save('preflight.json',report);
      if (kind==='calibration') {
        assert.equal(plan.pin,report.pin,'Runner drift');
        const stress=store(command,'stress115a');
        const file='offline-'+plan.pin+'.json';
        if (v.live) {
          const prior=stress.read(file);
          assert.equal(prior.pin,plan.pin);
          storage.save('stress-'+startedAt+'.json',{samples:[...prior.samples,...report.samples]});
        } else if (!fs.existsSync(stress.file(file))) stress.save(file,report);
        console.log(JSON.stringify({clients:report.installations.length,samples:report.samples.length}));
      }
      if (v.live) storage.save('preflight-'+startedAt+'.json',report);
      plan.pin = report.pin;
    }
    if (kind==='full' || v.suite) execFileSync(process.execPath,['--test','--test-concurrency=6','follow-up/unification/tests/*.cjs'],
      {cwd:checkout,stdio:'inherit',windowsHide:true});
  }
  if (v.simulate) {
    storage=store(command,'simulation',output);
    Object.assign(plan,{command,name:'simulation',clock:campaignClock(kind,startedAt,storage),
      usd:plan.estimate.reservedUSD,lunaUSD:plan.estimate.reservedLunaUSD});
  }
  save('plan.json',plan);
  if (execution==='offline') return;
  const result = await campaign(plan,plan.name,output,storage,undefined,v.live);
  writeReport(output,result);
  if (result.rows.some(blocks)) process.exitCode=1;
  console.log(JSON.stringify({recommendation:result.recommendation, decision:result.decision, outOfTime:result.outOfTime, cases:result.rows.length,
    measured:result.rows.filter(r=>r.valid && r.status!=='blocked').length, stopReason:result.stopReason, report:path.join(output,'report.md')}));
}
if (require.main===module) main(process.argv.slice(2)).catch(e=>{console.error(e.stack);process.exitCode=1;});
function scorePlan(plan,storage) {
  assert(!closure(storage),'Closed campaign');
  if (!fs.existsSync(storage.file('plan.json'))) storage.save('plan.json',plan);
  assert.deepEqual(storage.read('plan.json'),plan,'Pin or budget changed. Use a new campaign.');
  checkpoint(plan,storage,restore(plan,storage));
}
module.exports = { parse, preflight, reopen, frozenBuilds };
