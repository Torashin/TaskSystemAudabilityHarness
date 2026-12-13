'use strict';
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const {spawn}=require('node:child_process');
const {once}=require('node:events');
const {rounds,batches,isolated,memoryOff,pilotHold}=require('../matched/parallel.cjs');
const {campaign,campaignClock,store,admitBatch,simulate,review}=require('../matched/live.cjs');
const {reopen}=require('../matched/compare.cjs');
const {schedule}=require('../matched/matrix.cjs');
const {scratch}=require('../matched/preflight.cjs');
const {digest}=require('../drivers/materials.cjs');
const {progress}=require('../matched/dashboard.cjs');
const rows=schedule('full',{});
const name='parallel',command='parallel simulation';
const [first,second]=rounds(rows)[0];
function setup(root,after=0) {
  const storage=store(command,name,root);
  const plan={rows,kind:'full',name,command,execution:'simulation',builds:{dev:{},candidate:{}},pin:'test',
    usd:100,lunaUSD:10,clock:campaignClock('full',Date.now(),storage),parallel:{after,rounds:rounds(rows.slice(after))}};
  return {storage,plan};
}

async function child(root,phase) {
  const {storage,plan}=setup(root);
  const halt=()=>{
    process.stdout.write('ready\n');
    return new Promise(()=>setInterval(()=>{},1000));
  };
  const original=storage.save;
  storage.save=(n,value)=>{
    if (phase==='saving'&&n===second+'.json') {
      fs.writeFileSync(storage.file(n+'.part-'+'a'.repeat(64)),'{',{flush:true});
      halt();
      Atomics.wait(new Int32Array(new SharedArrayBuffer(4)),0,0);
    }
    original(n,value);
    if (phase==='between'&&n===second+'.json') halt();
  };
  await campaign(plan,name,root,storage,async row=>{
    assert.equal(storage.read(row.id+'.start.json').id,row.id);
    fs.appendFileSync(path.join(root,'calls'),row.id+'\n',{flush:true});
    if (row.id===first) return new Promise(()=>setInterval(()=>{},1000));
    assert.equal(row.id,second);
    if (phase==='both') return halt();
    return {...simulate(row),usd:.03};
  });
}

if (process.argv[2]==='child') {
  child(process.argv[3],process.argv[4]).catch(e=>{console.error(e);process.exitCode=1});
} else {
  const test=require('node:test');
  test('first parallel round stops until the review matches both archives',async()=>{
    const root=scratch(),{plan,storage}=setup(root);
    plan.parallel.pilot=true;
    const result=await campaign(plan,name,root,storage,async row=>isolated({plan,row}));
    assert.match(result.stopReason,/pilot awaiting/);
    assert.equal((await reopen(name,true,root)).completed,2);
    const measured=result.rows.filter(r=>r.archive);
    const reviewedPilot=measured.map(r=>[r.id,r.evidenceSha256]);
    const change={revisions:[plan.parallel,{reviewedPilot}]};
    assert.equal(pilotHold({execution:'live'},change,measured),false);
    reviewedPilot[1][1]='wrong';
    assert.throws(()=>pilotHold({execution:'live'},change,measured),/evidence changed/);
    const last=measured.find(r=>r.id===progress(result).lastVerified);
    storage.save('closed.json',{last:last.id,after:2,finishedAt:last.finishedAt,reason:'Closed by owner'});
    const state=await reopen(name,true,root);
    assert.equal(state.remaining,0);
    assert.equal(state.stopReason,'Closed by owner');
    await assert.rejects(campaign(plan,name,root,storage),/Closed campaign/);
    assert.doesNotMatch(fs.readFileSync(path.join(storage.reports,'recovery.md'),'utf8'),/resume --name/);
  });
  test('disable automatic memory without losing within-case restarts',()=>{
    const profile={launch:()=>({env:{},args:['--resume','case']}),options:()=>({args:[]})};
    const a=memoryOff('claude',profile),b=memoryOff('codex',profile);
    assert.deepEqual(profile.launch(),{env:{CLAUDE_CODE_DISABLE_AUTO_MEMORY:'1'},args:['--resume','case']});
    assert.deepEqual(profile.options().args,['--disable','memories','--disable','external_agent_memory_import']);
    assert.equal(a.launches,1);
    assert.equal(b.launches,1);
  });
  for (const phase of ['both','saving','between']) {
    test('kill two-client campaign during '+phase+' and restart from retained files',async t=>{
      const root=scratch(),storage=store(command,name,root);
      const child=spawn(process.execPath,[__filename,'child',root,phase],{windowsHide:true,stdio:['ignore','pipe','inherit'],timeout:30000});
      t.after(()=>{if(child.exitCode===null&&!child.killed)child.kill()});
      const exit=once(child,'exit');
      assert.equal(await Promise.race([once(child.stdout,'data').then(([b])=>String(b).trim()),exit.then(()=>'exited')]),'ready');
      await assert.rejects(reopen(name,true,root),/Active campaign lock/);
      const active=await reopen(name,false,root);
      assert.deepEqual(active.running,phase==='between'?[first]:[first,second]);
      child.kill('SIGKILL');
      await exit;
      const hashes=fs.readdirSync(storage.dir).filter(n=>n.endsWith('.json')).map(n=>[n,digest(storage.file(n))]);
      for (const id of [first,second]) {
        const {base}=storage.read(id+'.start.json');
        fs.renameSync(base,base+'-lost');
      }
      fs.renameSync(storage.reports,storage.reports+'-lost');
      const state=await reopen(name,true,root);
      assert.deepEqual(state.interrupted,phase==='both'?[first,second]:[first]);
      assert.equal(state.completed,phase==='both'?0:1);
      assert.equal(state.outstanding.length,74);
      const result=review(name,storage);
      assert.equal(result.spend,phase==='both'?3.75:.28);
      assert.equal(result.lunaSpend,.25);
      assert.deepEqual(result.clock,storage.read('plan.json').clock);
      assert.equal((await reopen(name,true,root)).completed,state.completed);
      assert.equal(fs.readFileSync(path.join(root,'calls'),'utf8'),first+'\n'+second+'\n');
      for (const [n,hash] of hashes) assert.equal(digest(storage.file(n)),hash);
    });
  }
  test('paired admission reserves both matched groups, rejects drift and enforces both caps',()=>{
    const {plan}=setup(scratch());
    const [pair]=batches(plan);
    assert.equal(admitBatch({...plan,usd:7.49},pair,[]),'Insufficient total budget');
    assert.equal(admitBatch({...plan,lunaUSD:.49},pair,[]),'Insufficient Luna budget');
    assert.equal(admitBatch({...plan,usd:7.5,lunaUSD:.5},pair,[]),null);
    assert.equal(admitBatch(plan,pair,[{status:'infrastructure',valid:false}]),'infrastructure evidence for undefined');
    plan.parallel.rounds[0].reverse();
    assert.throws(()=>batches(plan),/Changed parallel order/);
  });
  test('finish peer after one failure and admit neither next case',async()=>{
    const root=scratch(),{plan,storage}=setup(root);
    const calls=[];
    const result=await campaign(plan,name,root,storage,async r=>{
      calls.push(r.id);
      if (r.id===first) throw Error('simulated failure');
      return isolated({row:r,plan});
    });
    assert.deepEqual(calls,[first,second]);
    assert.equal(result.rows[2].status,'graded');
    assert.equal(result.rows[0].valid,false);
    assert.equal((await reopen(name,true,root)).completed,2);
  });
  test('full serial prefix and 12 paired rounds retain each case once',async()=>{
    const root=scratch(),{plan,storage}=setup(root,52);
    const calls=[],active=new Set();
    let max=0;
    const result=await campaign(plan,name,root,storage,async row=>{
      assert(!active.has(row.provider));
      active.add(row.provider);
      calls.push(row.id);
      max=Math.max(max,active.size);
      if (row.order>52) await new Promise(resolve=>setTimeout(resolve,row.provider==='claude'?5:1));
      active.delete(row.provider);
      return simulate(row);
    });
    assert.equal(max,2);
    assert.deepEqual(calls,batches(plan).flat().map(r=>r.id));
    assert.equal(new Set(calls).size,76);
    assert.equal(progress(result).remaining,0);
    assert.equal(progress({...result,rows:result.rows.map(r=>r.order>52?{...r,status:'unattempted'}:r)}).remaining,11340);
    assert.equal((await reopen(name,true,root)).completed,76);
  });
}
