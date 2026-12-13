'use strict';
const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const { scratch }=require('../matched/preflight.cjs');
const { schedule }=require('../matched/matrix.cjs');
const { store,campaign,review,simulate,campaignClock,charge,admission }=require('../matched/live.cjs');
const { markdown,score }=require('../matched/scorecard.cjs');

test('the approved interruption retains the full charge, failed grade and unknown saving',()=>{
  const {verifyCut,mark,blocks}=require('../matched/interruption.cjs');
  const storage=store(null,'coordination112b'), plan=storage.read('plan.json');
  const [row,next]=plan.rows, r=storage.read(row.id+'.json');
  assert(verifyCut(storage,row,r));
  assert(blocks(r));
  assert(blocks(mark({name:'another'},row,{...r,controllerInterrupted:true})));
  assert(!blocks(mark(storage,row,{...r})));
  assert(blocks(mark(storage,row,{...r,roles:{...r.roles,worker:{...r.roles.worker,interrupted:false}}})));
  assert(blocks(mark(storage,row,{...r,meter:{...r.meter,requests:0}})));
  for (const change of [{charged:r.usd},{valid:false},{status:'infrastructure'},{events:[]},{accepted:3},
    {error:'driver error'},{tokens:0},{stop:'budget'}]) assert(!verifyCut(storage,row,{...r,...change}));
  const result=score(plan,[{...r,provider:row.provider}]);
  assert.equal(result.spend,row.reserve);
  assert.equal(result.rows[0].accepted,0);
  assert.equal(result.rows[0].perAccepted,null);
  assert.equal(result.comparisons.find(c=>c.pairs[0].id===next.pair).difference.tokens,null);
});

test('Claude admission waits outside the attempt and refuses an expired login',async()=>{
  const {waitForAccess}=require('../matched/live.cjs');
  const {plan}=fixture(), row=plan.rows.find(r=>r.provider==='claude');
  let minutes=20,refreshes=0,waits=0;
  const available=()=>minutes;
  const refresh=()=>{refreshes++; minutes=479;};
  const wait=async()=>{waits++;minutes=0;};
  await waitForAccess(plan,row,available,refresh,wait);
  assert.deepEqual([waits,refreshes],[1,1]);
  await waitForAccess(plan,row,available,refresh,wait);
  assert.deepEqual([waits,refreshes],[1,1]);
  minutes=-5;
  await assert.rejects(waitForAccess(plan,row,available,()=>{},wait),/Claude access/);
  assert.equal(waits,1);
});

test('a missing submission needs proof that both turns ended at the controller cutoff',()=>{
  const {verifyCut}=require('../matched/interruption.cjs');
  const storage=store(null,'coordination112b'), row=storage.read('plan.json').rows[9];
  const r=storage.read(row.id+'.json');
  assert.equal(r.status,'no-submission');
  assert(verifyCut(storage,row,r));
  const last=r.events.at(-1);
  assert(!verifyCut(storage,row,{...r,events:[{...last,finishedAt:last.at+179999}]}));
  assert(!verifyCut(storage,row,{...r,roles:{...r.roles,owner:{...r.roles.owner,interrupted:false}}}));
});

test('Claude needs an acknowledged interrupted request and a matching last meter',()=>{
  const {verifyCut}=require('../matched/interruption.cjs');
  const storage=store(null,'coordination112b'), row=storage.read('plan.json').rows[10];
  const r=storage.read(row.id+'.json');
  assert.equal(r.accepted,1);
  assert(verifyCut(storage,row,r));
  assert(!verifyCut(storage,row,{...r,roles:{...r.roles,worker:{...r.roles.worker,meter:{}}}}));
  assert(!verifyCut(storage,row,{...r,roles:{...r.roles,worker:{...r.roles.worker,interrupted:false}}}));
  assert(!verifyCut(storage,row,{...r,accepted:r.requested}));
});

test('a wall cutoff before the first Claude result keeps unknown cost and full reservation',()=>{
  const {mark,blocks}=require('../matched/interruption.cjs');
  const storage=store(null,'coordination112b'), row=storage.read('plan.json').rows[12];
  const r=storage.read(row.id+'.json');
  const checked=mark(storage,row,{...r});
  assert(!blocks(checked));
  assert.equal(checked.status,'timeout');
  assert.equal(checked.usd,null);
  assert.equal(checked.charged,row.reserve);
  assert(!checked.complete && checked.controllerInterrupted);
  for (const change of [{error:'driver error'},{stop:'spend limit'},{stop:null},{usd:.56},{charged:0},
    {meter:{...r.meter,costUsd:1}},{elapsed:100}]) assert(blocks(mark(storage,row,{...r,...change})));
});

test('timed research proves controller restart and sums process deltas within the same thread',()=>{
  const {verifyCut}=require('../matched/interruption.cjs');
  const storage=store(null,'coordination112b'), row=storage.read('plan.json').rows[24];
  const r=storage.read(row.id+'.json');
  assert.equal(r.accepted,4);
  assert(verifyCut(storage,row,r));
  assert(!verifyCut(storage,row,{...r,data:{}}));
  assert(!verifyCut(storage,row,{...r,milestones:[]}));
  assert(!verifyCut(storage,row,{...r,roles:{...r.roles,resumedDeferred:{...r.roles.resumedDeferred,session:'other'}}}));
});

test('Claude may acknowledge several steering messages before one cumulative result',()=>{
  const {verifyCut}=require('../matched/interruption.cjs');
  const storage=store(null,'coordination112b'), row=storage.read('plan.json').rows[27];
  const r=storage.read(row.id+'.json');
  assert(verifyCut(storage,row,r));
  assert(!verifyCut(storage,row,{...r,roles:{...r.roles,owner:{...r.roles.owner,interrupted:true}}}));
});

test('offline grading preserves both Claude meters and the original failed receipt',()=>{
  const storage=store(null,'coordination112b');
  const id='ordinary75-1-1-claude-ordinary-dev';
  const original=storage.read(id+'.json');
  assert.equal(original.status,'infrastructure');
  const recovered=review(storage.name,storage).rows[4];
  assert.equal(recovered.id,id);
  assert.equal(recovered.originalError,original.error);
  assert.equal(recovered.archive,original.archive);
  assert.equal(recovered.charged,original.charged);
  assert.deepEqual(recovered.usage.parts,original.usage.parts);
  assert(recovered.complete && recovered.valid && !recovered.compliant);
  assert.deepEqual([recovered.checks,recovered.caught,recovered.accepted],[75,12,3]);
});

test('a viewer commit cannot change the product revision on resume',()=>{
  const {frozenBuilds}=require('../matched/compare.cjs');
  const saved=store(null,'coordination112b').read('plan.json').builds;
  const current={...saved,candidate:{...saved.candidate,commit:'49105ef'}};
  assert.deepEqual(frozenBuilds(current,saved),saved);
  current.candidate.tree=saved.dev.tree;
  assert.throws(()=>frozenBuilds(current,saved),/Product tree changed/);
});

function fixture() {
  const root=scratch(), storage=store('offline calibration','test',root);
  const rows=schedule('quick');
  const plan={rows,kind:'quick',builds:{base:{},candidate:{}},execution:'simulation',usd:1.68,lunaUSD:.48,
    command:'offline calibration',pin:'before',clock:campaignClock('quick',Date.now(),storage)};
  return {storage,plan,run:()=>campaign(plan,'test',root,storage),report:()=>review('test',storage)};
}

test('whole groups need both caps and enough time after setup',()=>{
  const {plan}=fixture(), row=plan.rows[0];
  assert.match(admission({...plan,usd:.23},row,[]),/total/);
  assert.match(admission({...plan,lunaUSD:.23},row,[]),/Luna/);
  assert.match(admission(plan,row,[],plan.clock.deadline-400000),/time/);
  assert.match(admission(plan,row,[{complete:false,valid:true}]),/incomplete/);
  assert.equal(admission(plan,row,[]),null);
});

test('invalid charges stop new starts and never lower a reservation',()=>{
  const row=schedule('quick')[0];
  for (const usd of [null,undefined,NaN,-1,0,1]) {
    const result=charge(row,{usd,valid:true,complete:true,tokens:50});
    assert(!result.complete && !result.valid);
    assert(result.charged>=row.reserve);
    assert.match(result.error,/meter/);
  }
  assert.equal(charge(row,{usd:.03,complete:true,valid:true}).charged,.03);
});

test('simulated campaign reopens without another start and checks raw evidence',async()=>{
  const {plan,storage,run,report}=fixture();
  const result=await run();
  assert.equal(result.decision,'advance to full review');
  assert.equal(result.rows.length,8);
  const entries=fs.readdirSync(storage.dir);
  const again=await run();
  assert.deepEqual(fs.readdirSync(storage.dir),entries);
  assert.equal(again.decision,report().decision);
  assert.match(markdown(report()),/Queue activity during ordinary work/);
  assert.match(markdown(report()),/Change in queue overhead/);
  plan.pin='after';
  await assert.rejects(run,/Pin or budget changed/);
  fs.appendFileSync(storage.file(result.rows[0].archive),'corrupt');
  assert.throws(report,/hash mismatch/);
});

test('a stale lock, missing receipt and changed start fail closed',async()=>{
  const {plan,storage,run,report}=fixture(), id=plan.rows[0].id;
  storage.save('plan.json',plan);
  storage.save(id+'.start.json',{id,base:'abandoned'});
  const lock=storage.file('.running');
  fs.writeFileSync(lock,'stale');
  await assert.rejects(run,/lock/);
  const partial=report();
  assert.equal(partial.rows[0].status,'interrupted');
  assert.equal(partial.rows[1].status,'unattempted');
  fs.renameSync(lock,storage.file('lock.inspected'));
  const resumed=await run();
  assert.match(resumed.stopReason,/interrupted/);
  assert.equal(resumed.spend,.12);
  assert(!fs.existsSync(storage.file(id+'.json')));
  fs.appendFileSync(storage.file(id+'.start.json'),' ');
  assert.throws(report,/hash mismatch/);
});

test('losing both files for the last attempt cannot turn it into a fresh start',async()=>{
  const {plan,storage,run}=fixture();
  await run();
  for (const ext of ['.json','.start.json']) {
    const file=storage.file(plan.rows.at(-1).id+ext);
    fs.renameSync(file,file+'.missing');
  }
  await assert.rejects(run,/Missing retained/);
});

test('live receipt checks bind the grade to the native meter, model, seed and contract',()=>{
  const {plan}=fixture();
  plan.execution='live';
  const pair=plan.rows.slice(0,2).map(row=>{
    const r=simulate(row);
    r.roles.worker.observed={model:row.model,effort:'high'};
    const meter={tokens:r.usage.parts[0].tokens,usd:.01,meterComplete:true,requestMeterComplete:true};
    return {...r,synthetic:false,provider:'codex',meter,usd:.01,charged:.01,archive:r.id+'.tar',installation:{hash:'fixture'},
      contract:'same task',seed:'a'.repeat(40),evidenceSha256:'b'.repeat(64)};
  });
  assert.equal(score(plan,pair).decision,'inconclusive');
  for (const change of [{contract:'different'}, {seed:'b'.repeat(40)}, {tokens:1}, {usd:.02}, {synthetic:true}]) {
    assert.throws(()=>score(plan,[pair[0],{...pair[1],...change}]));
  }
  pair[0].roles.worker.observed.model='wrong';
  assert.throws(()=>score(plan,pair));
});
