'use strict';
const fs = require('node:fs');
const path = require('node:path');
const assert = require('node:assert/strict');
const { execFileSync } = require('node:child_process');
const { tar, checkout, digest, json, lib } = require('../drivers/materials.cjs');

const { sha, git, readFile, records } = require('../drivers/one-turn.cjs');
const { prepare, config } = require('./runtime.cjs');
const { scratch, dependencies, fingerprint } = require('./preflight.cjs');
const { usage, nativeTokens } = require('./evidence.cjs');
const { required, score, markdown } = require('./scorecard.cjs');
const { clock, fits } = require('./deadline.cjs');
const {amendment,mark,blocks}=require('./interruption.cjs');
const parallel=require('./parallel.cjs');

function rolesFor(row) {
  if (row.work === 'replication') return ['worker','peer','reader'];
  if (row.work === 'ordinary75') return ['worker','reader'];
  if (row.work === 'interactive') return ['worker','owner','resumedDeferred','peer'];
  if (row.work === 'recovery') return ['worker','owner','peer','reader'];
  if (row.work === 'research') return ['worker','owner','peer','reader','resumedDeferred','resumedIdle'];
  return ['worker'];
}

function normalize(row, outcome, measured) {
  const { completed, accepted, requested = 1, controls = {}, ...details } = outcome;
  const { usage: meter, roles, status } = measured;
  const queued = row.mode === 'queue';
  const controlsPassed = Object.values(controls).filter(v=>v==='passed').length;
  const coverage = rolesFor(row).every(name=>roles[name]?.startup && !roles[name].error);
  const evidence = queued && controls.handoff === 'passed' ? completed : 0;
  return { id:row.id, status, valid:true, ...measured, requested, completed, accepted, controls, controlsPassed,
    reproduced: evidence, cited:evidence, checks:0, possible:0, caught:0, falseFailures:0, regressions:0, recoveries:0,
    core:0, strict:0, ...details, tokens:meter.total, worker:meter.worker, complete:meter.complete, roleCoverage:coverage };
}

function simulate(row) {
  const requested = ({research:6,ordinary75:3,interactive:5,recovery:2,replication:3})[row.work] || 1;
  const possible = row.expectedChecks;
  const controlsMap = Object.fromEntries(required(row).map(key=>[key,'passed']));
  const roles = {}, sessions = [];
  let total = 0;
  for (const [index,name] of rolesFor(row).entries()) {
    const session = row.id + ':' + name;
    const input = (row.arm === 'candidate' ? 700 : 900) + (row.mode === 'queue' ? 100 : 0) + index;
    const raw = row.provider === 'codex' ? { inputTokens:input+100,cachedInputTokens:100,outputTokens:50,totalTokens:input+150 } :
      { inputTokens:input,cacheReadInputTokens:80,cacheCreationInputTokens:20,outputTokens:50 };
    const tokens = nativeTokens(row.provider, raw);
    roles[name] = { session, startup:true, raw, tokens, complete:true };
    sessions.push({sessionId:session,processes:[name],tokens,complete:true});
    total += tokens.total;
  }
  const tokens = Object.fromEntries(Object.keys(sessions[0].tokens).map(key =>
    [key,sessions.reduce((n,s)=>n+s.tokens[key],0)]));
  const meter = usage(row.provider,roles,{sessions,tokens,complete:true,meterComplete:true,requestMeterComplete:true});
  return normalize(row,{ requested,completed:requested,accepted:requested,checks:possible,possible,
    reproduced:requested,cited:row.mode === 'queue' ? requested : 0,controls:controlsMap,compliant:true,
    caught:row.work === 'ordinary75' ? 13 : row.work==='maintenance' ? require('./workloads.cjs').maintenance.mutants.length : row.work==='median' ? 3 : 0,
    strict:Number(row.workload==='public') },{roles,usage:meter,elapsed:total/100,usd:0,status:'graded',
      queueUse:{workerLogs:{worker:null},opened:null,claims:null},synthetic:true});
}

async function trial(row, plan, base, prior, runtime) {
  const setupAt = Date.now();
  const prepared = await prepare({ provider:row.provider, tree:plan.builds[row.arm].tree, base, id:'case',
    runtime, workload:row.allocation, allowance:row.pilot && row.provider==='claude' ? .30 : row.reserve, live:true });
  const { s, harness } = prepared;
  clearTimeout(s.timer);
  const prompts = [], send = s.send.bind(s), start = s.start.bind(s), close = s.close.bind(s);
  const processList = s.roles || s.sessions;
  let end, outcome, error;
  Object.assign(s,{ provider:row.provider,harness });
  const startClock = () => {
    s.started = Date.now();
    s.deadline = s.started + row.seconds * 1000;
    s.timer = setTimeout(()=>void s.stopAll('wall limit'),row.seconds * 1000);
  };
  let started = false;
  const dates = ['GIT_AUTHOR_DATE','GIT_COMMITTER_DATE'];
  const originalDates = dates.map(k=>process.env[k]);
  function restoreDates() {
    dates.forEach((key,i) => {
      if (originalDates[i] === undefined) delete process.env[key];
      else process.env[key] = originalDates[i];
    });
  }
  s.start = (...args) => {
    if (!started) {
      started = true;
      restoreDates();
      s.seed = git(s.repo,'rev-parse','HEAD^{tree}');
      s.initialCommit = git(s.repo,'rev-parse','HEAD');
      assert(fits(plan,row), 'Insufficient time after setup');
      startClock();
    }
    return start(...args);
  };
  s.send = (role,text,tag) => {
    if (tag === 'go' && row.work === 'research') {
      const saved = require('./controls.cjs').board(s.repo).saved(['baseline','smoothing','filtering']);
      s.beforeGo = { saved, page:readFile(s.repo,'task_list/SESSION.md')?.toString(),
        hold:/^paused\b/i.test(readFile(s.repo,'task_list/queue/STATE')?.toString() || ''),
        open:records(s.repo,'open').length };
    }
    prompts.push({ role:role?.name, text, tag, hash:sha(text), at:Date.now() });
    return send(role,text,tag);
  };
  s.close = async role => {
    if (role && !role.exited) { await close(role); end = Date.now(); }
    if (role && [...processList.values()].every(r=>r.exited) && role.name === rolesFor(row).at(-1)) clearTimeout(s.timer);
  };
  try {
    s.limit = { ...s.limit, wallSeconds:row.seconds };
    if (row.pilot && row.provider==='claude') Object.assign(s.limit,{usd:row.reserve,slots:{worker:row.reserve}});
    s.deadline = Date.now() + row.seconds*1000;
    for (const key of dates) process.env[key] = '2000-01-01T00:00:00Z';
    try { outcome = await require('./workloads.cjs').execute(s,row,prior); }
    catch (e) { error = e.stack; }
    finally {
      restoreDates();
      clearTimeout(s.timer);
      for (const role of processList.values()) await s.close(role);
    }
    const roles = prepared.roles(), meter = s.usage();
    for (const [name,r] of Object.entries(roles)) {
      const session = processList.get(name);
      if (row.provider === 'codex') {
        r.session = session.sessionId;
        r.observed = r.startup;
        r.startup = !!r.observed?.valid && (name === 'reader' || row.arm==='stock' ? !r.observed.hooks?.length : r.hook === true);
      }
    }
    const startupFailure = Object.values(roles).some(r=>r.evidence?.hooks?.some(h=>h.event==='SessionStart' && h.exit>0) ||
      r.observed?.valid && r.hook === false);
    const invalid = !started || error || Object.values(roles).some(r=>!r.startup || r.error);
    const status = startupFailure ? 'startup-failure' : invalid ? 'infrastructure' :
      s.stopReason ? 'timeout' : outcome.completed ? 'graded' : 'no-submission';
    const raw = { id:row.id, seed:s.seed, initialCommit:s.initialCommit, beforeGo:s.beforeGo, roles, prompts, meter, error, status, stop:s.stopReason, valid:!invalid, usd:meter.usd ?? meter.costUsd,
      setup:(s.started-setupAt)/1000, elapsed:((end || Date.now())-s.started)/1000, grading:(Date.now()-(end || Date.now()))/1000,
      milestones:s.milestones, contract:s.contract, repo:s.repo, log:s.log, installation:installed(s, row),
      queueUse:require('./queue-use.cjs').queueUse(s,roles) };
    try {
      raw.usage = usage(row.provider,roles,meter);
      if (s.stopReason || invalid) raw.usage.complete = false;
      if (row.provider === 'claude') for (const part of raw.usage.parts.filter(p=>p.complete)) {
        const native = roles[part.roles.at(-1)].meter;
        assert.deepEqual(Object.keys(native),[config.models.claude]);
        assert.deepEqual(nativeTokens('claude',native[config.models.claude]),part.tokens);
      }
    } catch (e) { return { ...raw, valid:false, complete:false, error:e.stack, status:startupFailure ? status : 'infrastructure', outcome }; }
    return normalize(row,outcome || { completed:0,accepted:0 },raw);
  } finally { await prepared.restore(); }
}

function installed(s,row) {
  const codex = row.provider === 'codex';
  if (row.arm==='stock') return {harness:false,settings:digest(codex ? path.join(s.location.profile,'config.toml') :
    path.join(s.root,'worker/home/.claude/settings.json'))};
  const home = codex ? s.location.four[s.arm].home : path.join(s.root,'worker/home');
  const files = codex ? ['.codex/AGENTS.md','.codex/hooks.json','.codex/config.toml'] : ['.claude/CLAUDE.md','.claude/settings.json'];
  return Object.fromEntries(files.map(name=>[name,digest(path.join(home,name))]));
}

function within(plan, row, completed) {
  const spent = provider => completed.filter(r=>!provider || provider===r.provider).reduce((n,r)=>n+r.charged,0);
  return spent() + row.reserve <= plan.usd + 1e-9 &&
    (row.provider !== 'codex' || spent('codex') + row.reserve <= plan.lunaUSD + 1e-9);
}

function admission(plan,row,receipts,now=Date.now()) {
  const bad=receipts.find(blocks);
  if (bad) return (bad.status || 'incomplete')+' evidence for '+bad.id;
  if (!fits(plan,row,now)) return 'Insufficient time for matched group';
  const reserve=plan.rows.filter(r=>r.pair===row.pair && r.order>=row.order).reduce((n,r)=>n+r.reserve,0);
  const group={...row,reserve};
  if (!within({...plan,lunaUSD:Infinity},group,receipts)) return 'Insufficient total budget';
  if (!within(plan,group,receipts)) return 'Insufficient Luna budget';
  return null;
}

function admitBatch(plan,rows,receipts) {
  if (plan.kind==='calibration') {
    const bad=receipts.find(blocks);
    if (bad) return bad.status+' evidence for '+bad.id;
    if (!fits(plan,rows[0])) return 'Insufficient time for matched group';
    const unseen=plan.rows.filter(r=>r.repeat===rows[0].repeat&&!receipts.some(s=>s.id===r.id));
    const held=[...receipts,...unseen.map(r=>({...r,charged:r.reserve}))];
    if (!within(plan,{reserve:0},held)) return 'Insufficient total budget';
    if (!within(plan,{reserve:0,provider:'codex'},held)) return 'Insufficient Luna budget';
    return null;
  }
  const reserved=[...receipts];
  for (const row of rows) {
    const reason=admission(plan,row,reserved);
    if (reason) return reason;
    for (const r of plan.rows.filter(r=>r.pair===row.pair&&r.order>=row.order))
      reserved.push({provider:r.provider,charged:r.reserve,complete:true,valid:true});
  }
  return null;
}

function charge(row,result) {
  const usd=result.usd;
  if (!Number.isFinite(usd) || usd<0 || usd>row.reserve || (usd===0 && result.tokens && !result.synthetic)) {
    result={...result,valid:false,complete:false,status:'infrastructure',error:result.error || 'Invalid or over-budget meter'};
  }
  return {...result,charged:result.complete ? usd : Math.max(row.reserve,Number.isFinite(usd)?usd:0)};
}

function history(plan, dir, read) {
  const receipts = [];
  for (const row of plan.rows) {
    const attempt = row.id + '.start.json', result = row.id + '.json';
    if (!fs.existsSync(path.join(dir,attempt))) {
      assert(!fs.existsSync(path.join(dir,result)), 'Missing start marker');
      continue;
    }
    const start = read(attempt);
    assert.equal(start.id,row.id);
    const r = fs.existsSync(path.join(dir,result)) ? read(result) :
      { id:row.id, status:'interrupted',complete:false, charged:row.reserve, base:start.base };
    assert.equal(r.id,row.id);
    receipts.push({ ...r,provider:row.provider });
  }
  return receipts;
}

const { atomic, store, acquire } = require('./checkpoints.cjs');
const { dashboard,closure } = require('./dashboard.cjs');

function campaignClock(kind, startedAt, storage) {
  storage.inventory?.();
  const {file,save,read} = storage;
  if (!fs.existsSync(file('clock.json'))) {
    assert(!fs.existsSync(file('plan.json')), 'Campaign is missing its original clock');
    save('clock.json',{kind,startedAt});
  }
  const saved = read('clock.json');
  assert.equal(saved.kind,kind,'Campaign type changed');
  return clock(kind,saved.startedAt);
}

function retained(plan,storage) {
  const {dir,read,check,file,inventory}=storage;
  inventory();
  const saved=read('clock.json');
  assert.deepEqual(plan.clock,clock(saved.kind,saved.startedAt),'Clock changed');
  const receipts=history(plan,dir,read);
  const change=amendment(storage);
  const order=parallel.batches(plan,change).flat().map(r=>r.id);
  assert.deepEqual(receipts.map(r=>r.id).sort(),order.slice(0,receipts.length).sort(),'Missing earlier start');
  for (const r of receipts) {
    if (r.archive) {
      assert.equal(r.archive,r.id+(plan.execution==='simulation'?'.raw.json':'.tar'));
      check(r.archive);
      assert.equal(digest(file(r.archive)),r.evidenceSha256,'Receipt archive hash mismatch');
    } else assert(!r.valid || r.status==='blocked','Missing raw evidence');
    const row=plan.rows.find(row=>row.id===r.id);
    if (r.id===change?.regraded) {
      assert(r.status==='infrastructure' && !r.valid && r.charged===row.reserve);
      assert.match(r.error,/grade is not a function/);
      const measured=usage(row.provider,r.roles,r.meter);
      assert(measured.complete && measured.total===r.tokens);
      const {outcome}=read('regrade.json');
      assert.equal(outcome.grade.hiddenTotal,75);
      assert.equal(outcome.grade.defectsTotal,13);
      const raw={...r,originalError:r.error,error:null,usage:measured,status:'graded',valid:true,regraded:true};
      Object.assign(r,normalize(row,outcome,raw));
    }
    mark(storage,row,r);
  }
  return receipts;
}

function reportFor(plan,receipts,storage) {
  const failed=receipts.find(blocks);
  const change=amendment(storage);
  const batches=parallel.batches(plan,change);
  const pilot=plan.kind==='calibration';
  const stop=pilot && fs.existsSync(storage.file('stop.json')) && storage.read('stop.json');
  const rounds=batches.filter(batch=>pilot||batch.length>1).map(batch=>batch.map(r=>r.id));
  const seen=new Set(receipts.map(r=>r.id));
  const next=batches.map(batch=>batch.filter(r=>!seen.has(r.id))).find(batch=>batch.length);
  return {...score(plan,receipts),...(change && {continuation:change}),...(rounds.length&&{rounds}),
    ...(pilot&&{reviews:require('./calibration.cjs').reviews(storage)}),
    stopReason:stop?stop.reason:failed && plan.name ? failed.status+' evidence for '+failed.id :
      parallel.pilotHold(plan,change,receipts) ? 'Parallel pilot awaiting evidence review' :
      next ? admitBatch(plan,next,receipts) || 'Paused before '+next.map(r=>r.id).join(', ') : null};
}

function review(name,storage=store(null,name)) {
  const plan=storage.read('plan.json');
  return reportFor(plan,retained(plan,storage),storage);
}

function checkpoint(plan,storage,receipts,running=[]) {
  const result=reportFor(plan,receipts,storage);
  for (const id of [].concat(running)) {
    Object.assign(result.rows.find(r=>r.id===id),{status:'running'});
    result.stopReason=null;
  }
  fs.mkdirSync(storage.reports,{recursive:true});
  writeReport(storage.reports,result);
  dashboard(storage,result);
  return result;
}

function finalize(storage,row,archive) {
  storage.check(archive);
  const outcome=storage.read(row.id+'.outcome.json');
  assert.equal(outcome.id,row.id);
  const result={...outcome,archive,evidenceSha256:digest(storage.file(archive))};
  if (outcome.memoryPolicy) result.sealedAt=new Date().toISOString();
  storage.save(row.id+'.json',result);
  return storage.read(row.id+'.json');
}

function restore(plan,storage) {
  storage.recover();
  const receipts=retained(plan,storage);
  let restored=false;
  for (const last of receipts.filter(r=>r.status==='interrupted')) {
    const archive=last.id+(plan.execution==='simulation'?'.raw.json':'.tar');
    if (fs.existsSync(storage.file(archive)) && fs.existsSync(storage.file(last.id+'.outcome.json'))) {
      finalize(storage,last,archive);
      restored=true;
    }
  }
  return restored?retained(plan,storage):receipts;
}

// An empty client startup lets Claude renew its own login. Isolated workers still get access only.
function renew() {
  const {tools}=lib('benchmark').runtime();
  execFileSync(tools.bin,['--safe-mode','--no-session-persistence','--strict-mcp-config','--tools','',
    '-p','--input-format','stream-json','--output-format','stream-json','--verbose'],{
    input:'',cwd:'C:/tmp/h6',windowsHide:true,timeout:30000,
    env:{...process.env,DISABLE_AUTOUPDATER:'1',CLAUDE_CODE_DISABLE_NONESSENTIAL_TRAFFIC:'1'}
  });
}

async function waitForAccess(plan,row,available,refresh=renew,wait=require('node:timers/promises').setTimeout) {
  const needed=row.seconds/60+22;
  let minutes=available();
  while (minutes<needed && fits(plan,row)) {
    if (minutes<=5) {
      refresh();
      minutes=available();
      if (minutes>=needed || minutes<=0) break;
    }
    await wait(60000);
    minutes=available();
  }
  assert(minutes>=needed,'Claude access too short. No worker started. Check login and resume.');
}

async function campaign(plan, name, output, storage=store(plan.command,name), worker=simulate, locked=false) {
  assert(['live','simulation'].includes(plan.execution));
  const simulated=plan.execution==='simulation';
  const { read,save,file,check } = storage;
  const release=locked ? null : acquire(storage);
  const pilot=plan.kind==='calibration' && !simulated;
  const calibration=require('./calibration.cjs');
  try {
    storage.recover();
    assert(!closure(storage),'Closed campaign');
    if (!fs.existsSync(file('plan.json'))) save('plan.json',plan);
    assert.deepEqual(read('plan.json'),plan,'Pin or budget changed. Use a new campaign.');
    const receipts=restore(plan,storage);
    checkpoint(plan,storage,receipts);
    const running=new Set();
    for (const batch of parallel.batches(plan,amendment(storage))) {
      const pending=batch.filter(row=>!receipts.some(r=>r.id===row.id));
      if (pilot) {
        if (fs.existsSync(file('stop.json')) || receipts.some(blocks)) break;
        if (!pending.length) calibration.verifyRound(plan,batch,storage);
        else assert.equal(pending.length,batch.length,'Partial round. No additional launches.');
      }
      if (!pending.length) continue;
      if (parallel.pilotHold(plan,amendment(storage),receipts)) break;
      if (admitBatch(plan,pending,receipts)) break;
      if (!simulated) {
        dependencies();
        assert.equal(fingerprint(),amendment(storage)?.runner || plan.pin,'Runner drift');
        const row=pending.find(r=>r.provider==='claude');
        if (row) {
          const profile=require(path.join(lib('benchmark').runtime().e2e,'profile.cjs'));
          await waitForAccess(plan,row,()=>profile.token().minutesLeft);
          if (admitBatch(plan,pending,receipts)) break;
        }
      }
      if (pilot) {
        const reason=await require('./resources.cjs').admit(storage,batch,plan.rows.length-receipts.length);
        if (reason) {save('stop.json',{reason,at:Date.now()});break;}
        if (admitBatch(plan,pending,receipts)) break;
      }
      const finish=pilot && require('./resources.cjs').monitor(batch.length);
      const calls=[];
      try {
        const launches=pending.map(startCase);
        for (const launch of launches) if (launch) calls.push(launch());
      } finally {
        const settled=await Promise.allSettled(calls);
        if (pilot) save('load-'+batch[0].round+'.json',{samples:await finish()});
        for (const r of settled) if (r.status==='rejected') throw r.reason;
      }
      if (pilot && !receipts.some(blocks)) {
        assert(Date.now()<plan.clock.deadline-30000,'Time exhausted before review');
        calibration.verifyRound(plan,batch,storage);
        checkpoint(plan,storage,receipts);
      }
    }
    return checkpoint(plan,storage,retained(plan,storage));

    function startCase(row) {
      const base = scratch();
      const previous = receipts.find(r=>r.id===row.previous);
      let prior;
      if (row.previous) {
        assert(previous && plan.rows.some(p=>p.id===previous.id && p.arm===row.arm && p.provider===row.provider &&
          p.work===row.work && p.checkpoint===row.checkpoint-1),'Wrong predecessor');
        if (previous.status==='blocked' || (row.mode==='queue' && ['plan','release','handoff'].some(k=>previous.controls?.[k]!=='passed'))) {
          const blocked = { id:row.id,provider:row.provider,status:'blocked',complete:true,valid:true,charged:0,previous:row.previous };
          save(row.id+'.start.json',{id:row.id,base,time:new Date().toISOString()});
          save(row.id+'.json',blocked);
          receipts.push(blocked);
          checkpoint(plan,storage,receipts,[...running]);
          return;
        }
        assert(previous?.archive);
        check(previous.archive);
        if (simulated) prior=previous;
        else {
          const restore = scratch();
          execFileSync(tar,['-xf',file(previous.archive),'-C',restore,'case/repo'],{windowsHide:true});
          prior = { ...previous,repo:path.join(restore,'case/repo') };
        }
      }
      assert(fits(plan,row),'Insufficient time after restoring predecessor');
      const start={id:row.id,base,time:new Date().toISOString(),pid:process.pid};
      save(row.id+'.start.json',start);
      assert.deepEqual(read(row.id+'.start.json'),start);
      running.add(row.id);
      checkpoint(plan,storage,receipts,[...running]);
      return ()=>execute(row,base,prior);
    }

    async function execute(row,base,prior) {
      let result;
      try {
        if (simulated) result=await worker(row,prior);
        else result=await parallel.isolated({row,plan,base,prior,tools:path.join(scratch(),'tools')});
      } catch (e) {
        result={id:row.id,status:'infrastructure',valid:false,complete:false,error:e.stack,base};
      }
      result=charge(row,{...result,finishedAt:new Date().toISOString()});
      save(row.id+'.outcome.json',result);
      const archive=row.id+(simulated?'.raw.json':'.tar');
      if (simulated) save(archive,result.roles || {});
      else {
        const files=['case/repo','private-receipts'].filter(n=>fs.existsSync(path.join(base,n)));
        if (result.valid) assert.equal(files.length,2,'Incomplete evidence archive');
        if (files.length) storage.archive(archive,temp=>
          execFileSync(tar,['--exclude=.venv','-cf',temp,'-C',base,...files],{windowsHide:true}));
      }
      if (fs.existsSync(file(archive))) result=finalize(storage,row,archive);
      else {
        assert(!result.valid);
        save(row.id+'.json',result);
      }
      receipts.push(mark(storage,row,{...result,provider:row.provider}));
      running.delete(row.id);
      checkpoint(plan,storage,receipts,[...running]);
    }
  } catch (error) {
    if (pilot && !fs.existsSync(file('stop.json'))) save('stop.json',{reason:'Safety stop. Review controller error.',at:Date.now()});
    throw error;
  } finally { release?.(); }
}

function writeReport(dir,result) {
  atomic(path.join(dir,'scorecard.json'),JSON.stringify(result,null,2)+'\n');
  atomic(path.join(dir,'report.md'),markdown(result));
}
module.exports = { checkpoint, restore, campaign, campaignClock, store, simulate, trial, within, history, writeReport, normalize, review, admission, admitBatch, charge, waitForAccess };
