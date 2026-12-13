'use strict';
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const {spawn}=require('node:child_process');
const {once}=require('node:events');
const {scratch}=require('../matched/preflight.cjs');
const {schedule}=require('../matched/matrix.cjs');
const {store,campaign,campaignClock,simulate,review}=require('../matched/live.cjs');
const {reopen}=require('../matched/compare.cjs');
const {digest,json}=require('../drivers/materials.cjs');
const {owner}=require('../matched/checkpoints.cjs');

const name='cut',command='simulated recovery',rows=schedule('quick',{first:true});
const first=rows[0].id,second=rows[1].id;
const pathFor=(root,n)=>path.join(root,n);
const calls=root=>fs.readFileSync(pathFor(root,'calls'),'utf8').trim().split('\n');
function child(root,phase) {
  const storage=store(command,name,root);
  const plan={name,command,rows,kind:'quick',execution:'simulation',builds:{dev:{},candidate:{}},
    usd:.50,lunaUSD:.50,pin:'test',clock:campaignClock('quick',Date.now(),storage)};
  const halt=()=>{ process.stdout.write('ready\n'); };
  const worker=async row=>{
    assert.deepEqual(storage.read('plan.json'),plan);
    assert.equal(storage.read(row.id+'.start.json').id,row.id);
    fs.appendFileSync(pathFor(root,'calls'),row.id+'\n',{flush:true});
    if (phase==='worker' && row.id===second) {
      halt();
      await new Promise(()=>setInterval(()=>{},1000));
    }
    return {...simulate(row),usd:.03};
  };
  const write=fs.writeFileSync;
  fs.writeFileSync=(file,data,options)=>{
    if (phase==='receipt' && file.startsWith(storage.file(first+'.json.part-'))) {
      write(file,data.slice(0,32),options);
      halt();
      Atomics.wait(new Int32Array(new SharedArrayBuffer(4)),0,0);
    }
    write(file,data,options);
  };
  const rename=fs.renameSync;
  fs.renameSync=(src,dst)=>{
    if (phase==='indexed' && dst===storage.file(first+'.json')) {
      halt();
      Atomics.wait(new Int32Array(new SharedArrayBuffer(4)),0,0);
    }
    rename(src,dst);
    if (phase==='between' && dst===path.join(storage.reports,'recovery.md') &&
        fs.existsSync(storage.file(first+'.json'))) {
      halt();
      Atomics.wait(new Int32Array(new SharedArrayBuffer(4)),0,0);
    }
  };
  return campaign(plan,name,root,storage,worker);
}

if (process.argv[2]==='child') {
  child(process.argv[3],process.argv[4]).catch(e=>{console.error(e);process.exitCode=1;});
} else {
  const test=require('node:test');
  for (const phase of ['worker','receipt','indexed','between']) {
    test('terminate during '+phase+' and recover from retained files alone',async t=>{
      const root=scratch(),storage=store(command,name,root);
      const runner=spawn(process.execPath,[__filename,'child',root,phase],{windowsHide:true,stdio:['ignore','pipe','inherit'],timeout:45000});
      t.after(()=>{ if (runner.exitCode===null && !runner.killed) runner.kill(); });
      const closed=once(runner,'exit');
      assert.equal(await Promise.race([once(runner.stdout,'data').then(([data])=>String(data).trim()),closed.then(()=>'early exit')]),'ready');
      assert(owner(storage).alive);
      await assert.rejects(reopen(name,true,root),/Active campaign lock/);
      if (phase==='worker') assert.deepEqual((await reopen(name,false,root)).running,[second]);
      runner.kill('SIGKILL');
      await closed;
      assert(!owner(storage).alive);
      const plan=storage.read('plan.json');
      const preserved=fs.readdirSync(storage.dir).filter(n=>n.endsWith('.json')).map(n=>[n,digest(storage.file(n))]);
      for (const id of calls(root)) {
        const base=storage.read(id+'.start.json').base;
        fs.renameSync(base,base+'-unavailable');
      }
      fs.renameSync(storage.reports,storage.reports+'-unavailable');
      const status=await reopen(name,false,root);
      assert.equal(status.lastVerified,first);
      assert.equal(status.completed,1);
      assert.deepEqual(status.interrupted,phase==='worker'?[second]:[]);
      assert.deepEqual(status.outstanding,phase==='worker'?[]:[second]);
      assert.equal(owner(storage),null);
      const resumed=await reopen(name,true,root);
      const card=review(name,storage);
      assert.equal(resumed.completed,phase==='worker'?1:2);
      assert.equal(card.spend,phase==='worker'?.28:.03);
      assert.equal(card.lunaSpend,card.spend);
      assert.deepEqual(card.clock,plan.clock);
      assert.deepEqual(storage.read('plan.json'),plan);
      for (const [file,hash] of preserved) assert.equal(digest(storage.file(file)),hash);
      assert.deepEqual(calls(root),phase==='worker'?[first,second]:[first]);
      assert.deepEqual(json(path.join(storage.reports,'scorecard.json')).rows,card.rows);
      assert.match(fs.readFileSync(path.join(storage.reports,'dashboard.md'),'utf8'),/Candidate versus deployed/);
      assert.match(fs.readFileSync(path.join(storage.reports,'recovery.md'),'utf8'),/resume --name cut/);
      const before=fs.readFileSync(pathFor(root,'MANIFEST.md'),'utf8');
      await reopen(name,true,root);
      assert.equal(fs.readFileSync(pathFor(root,'MANIFEST.md'),'utf8'),before);
      assert.throws(()=>storage.save(first+'.json',{}),/Already retained/);
      fs.appendFileSync(storage.file(first+'.outcome.json'),'x');
      await assert.rejects(reopen(name,true,root),/hash mismatch/);
    });
  }
}
