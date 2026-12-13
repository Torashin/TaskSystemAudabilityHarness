'use strict';
const fs=require('node:fs');
const path=require('node:path');
const assert=require('node:assert/strict');
const {spawn}=require('node:child_process');
const {once}=require('node:events');
const {schedule,estimate}=require('../matched/matrix.cjs');
const {campaign,simulate,campaignClock,store,admitBatch,review}=require('../matched/live.cjs');
const {scratch}=require('../matched/preflight.cjs');
const {batches,rounds}=require('../matched/parallel.cjs');
const {parse,reopen}=require('../matched/compare.cjs');
const {products,protocol}=require('../matched/calibration.cjs');
const {project}=require('../matched/resources.cjs');
const {overlaps}=require('../../../tools/audit-matched.cjs');
const name='pilot',kind='calibration',rows=schedule(kind),command='simulated median';
function setup(root) {
  const storage=store(command,name,root);
  const plan={kind,name,command,rows,builds:{dev:{},candidate:{}},execution:'simulation',
    ...protocol(rows,parse([kind,'--simulate']).values),clock:campaignClock(kind,Date.now(),storage)};
  return {plan,storage};
}

async function interrupt(root,phase) {
  const {plan,storage}=setup(root);
  const save=storage.save;
  function stop() {
    process.send('stop');
    return new Promise(()=>setInterval(()=>{},1000));
  }
  storage.save=(n,value)=>{
    if (phase==='writing' && n===rows[11].id+'.json') {
      fs.writeFileSync(storage.file(n+'.part-'+'0'.repeat(64)),'{',{flush:true});
      stop();
      Atomics.wait(new Int32Array(new SharedArrayBuffer(4)),0,0);
    }
    save(n,value);
    if (phase==='between' && n===rows[7].id+'.json') {
      stop();
      Atomics.wait(new Int32Array(new SharedArrayBuffer(4)),0,0);
    }
  };
  await campaign(plan,name,root,storage,async row=>{
    assert.equal(storage.read(row.id+'.start.json').id,row.id);
    fs.appendFileSync(path.join(root,'calls'),row.id+'\n',{flush:true});
    if (row.round<7) return simulate(row);
    if (row.order===12) {
      if (phase==='active') return stop();
      if (phase==='sealed') setImmediate(stop);
      return simulate(row);
    }
    return new Promise(()=>{});
  });
}

if (process.argv[2]==='interrupt') interrupt(process.argv[3],process.argv[4]);
else {
  const test=require('node:test');
  test('fixed calibration and products, stage limits and schedule',()=>{
    const {plan}=setup(scratch());
    const retained=require('../../../kept-data/matched-coordination112b/plan.json');
    for (const [key,b] of Object.entries(products())) assert.deepEqual({...b,ref:key},retained.builds[key]);
    assert.equal(schedule('quick').length,8);
    assert.equal(schedule('full').length,76);
    assert.deepEqual(batches(plan).map(b=>b.length),[1,1,1,1,2,2,4]);
    assert.equal(new Set(rows.map(r=>r.id)).size,12);
    assert(rows.every(r=>r.expectedChecks===7 && r.seconds===300 && r.mode==='ordinary'));
    const e=estimate(rows);
    assert.deepEqual([e.plannedSeconds,e.reservedUSD,e.reservedLunaUSD,e.tokens],[2940,2.52,.72,2640000]);
    assert.equal(e.overheadSeconds+rows.reduce((n,r)=>n+r.seconds,0),4440);
    assert.throws(()=>parse([kind,'--usd','3']));
    assert.match(admitBatch({...plan,usd:.83},[rows[0]],[]),/total/);
    assert.match(admitBatch({...plan,lunaUSD:.23},[rows[0]],[]),/Luna/);
    assert.equal(admitBatch({...plan,usd:.84,lunaUSD:.24},rows.slice(-4),[]),null);
    const finishedAt=new Date(plan.clock.startedAt+1000).toISOString();
    const closed={after:1,last:rows[0].id,finishedAt,stoppedAt:plan.clock.startedAt+42000};
    const state=require('../matched/dashboard.cjs').progress({...plan,rows:[{...rows[0],finishedAt,status:'graded'}]},closed);
    assert.equal(state.elapsed,42);
    plan.clock.targetAt=0;
    assert.match(admitBatch(plan,[rows[0]],[]),/time/);
  });
  test('four-way overlap requires all participants and excludes partial windows',()=>{
    const ids=['a','b','c','d'],windows=new Map(ids.map(id=>[id,[0,9]]));
    assert.equal(overlaps([ids],windows)[0].peak,4);
    for (const id of ['d','c']) {
      windows.set(id,[9,12]);
      assert.throws(()=>overlaps([ids],windows),/overlap/);
    }
    windows.delete('a');
    assert.deepEqual(overlaps([ids],windows),[]);
  });
  test('project stress and later peaks with CPU, RAM and archive margins',()=>{
    const samples=Array.from({length:7},(_,i)=>({at:i*5000,total:i*100,idle:i*90,
      available:8e9,committed:1e9,limit:12e9,free:32e9}));
    const check=extra=>project([{width:1,bytes:1e9,cpu:5,storage:1e6,...extra}],samples,4,12).reason;
    assert.equal(check(),null);
    assert.equal(check({cpu:20}),'CPU margin');
    assert.equal(check({bytes:2e9}),'RAM margin');
    assert.equal(check({storage:3e9}),'Disk margin');
    assert.throws(()=>check({cpu:NaN}));
    samples.splice(2,1);
    assert.throws(()=>check());
  });
  test('all FULL dependencies use matching history and propagate a blocked predecessor',async()=>{
    const root=scratch(),storage=store(command,name,root),full=schedule('full');
    const plan={kind:'full',rows:full,command,name,builds:{dev:{},candidate:{}},execution:'simulation',
      clock:campaignClock('full',Date.now(),storage),parallel:{after:0,rounds:rounds(full)},usd:100,lunaUSD:10};
    const first=full.find(r=>r.work==='dag_execution');
    const result=await campaign(plan,name,root,storage,async (row,prior)=>{
      assert.equal(prior?.id??null,row.previous);
      return {...simulate(row),...(row.id===first.id&&{status:'blocked'})};
    });
    assert.equal(result.rows.filter(r=>r.status==='blocked').length,2);
    assert.equal(result.rows.filter(r=>r.archive).length,75);
  });
  test('rate limit, overage and absent charge prevent the next launch',async()=>{
    for (const fault of [{valid:false,status:'infrastructure',error:'rate limit'},{usd:.121},{usd:null}]) {
      const root=scratch(),{plan,storage}=setup(root);
      const jobs=[];
      const result=await campaign(plan,name,root,storage,async row=>{
        jobs.push(row.id);
        return {...simulate(row),...fault};
      });
      assert.deepEqual(jobs,[rows[0].id]);
      assert.match(result.stopReason,/infrastructure/);
      assert.equal((await reopen(name,true,root)).completed,1);
    }
  });
  for (const phase of ['active','writing','sealed','between']) test('four workers recover after '+phase,async t=>{
    const root=scratch(),storage=store(command,name,root);
    const child=spawn(process.execPath,[__filename,'interrupt',root,phase],{windowsHide:true,stdio:['ignore','ignore','inherit','ipc'],timeout:60000});
    t.after(()=>child.kill());
    const exit=once(child,'exit');
    assert.equal(await Promise.race([once(child,'message').then(v=>v[0]),exit.then(()=>false)]),'stop');
    await assert.rejects(reopen(name,true,root),/Active campaign/);
    child.kill('SIGKILL');
    await exit;
    for (const row of rows) {
      const n=row.id+'.start.json';
      if (!fs.existsSync(storage.file(n))) continue;
      const {base}=storage.read(n);
      fs.renameSync(base,base+'-offline');
    }
    const state=await reopen(name,true,root);
    assert.equal(state.completed,phase==='between'?12:phase==='active'?8:9);
    assert.equal(state.interrupted.length,12-state.completed);
    const result=review(name,storage);
    assert.deepEqual(result.clock,storage.read('plan.json').clock);
    for (const r of result.rows.filter(r=>r.status==='interrupted')) assert.equal(r.charged,r.reserve);
    if (phase==='writing') assert(fs.readdirSync(storage.dir).some(n=>n.includes('.part-')));
    await reopen(name,true,root);
    const calls=fs.readFileSync(path.join(root,'calls'),'utf8').trim().split('\n');
    assert.equal(calls.length,phase==='between'?8:12);
    assert.equal(new Set(calls).size,calls.length);
    fs.appendFileSync(storage.file(rows[0].id+'.raw.json'),'!');
    await assert.rejects(reopen(name,true,root),/hash mismatch/);
  });
}
