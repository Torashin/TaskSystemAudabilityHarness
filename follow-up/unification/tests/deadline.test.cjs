'use strict';
const assert = require('node:assert/strict');
const test = require('node:test');
const fs = require('node:fs');
const path = require('node:path');
const { spawnSync } = require('node:child_process');
const { estimate, schedule, controls, problems } = require('../matched/matrix.cjs');
const { budget, clock, fits, watch } = require('../matched/deadline.cjs');
const { campaignClock } = require('../matched/live.cjs');
const { scratch } = require('../matched/preflight.cjs');
const { score, markdown } = require('../matched/scorecard.cjs');

for (const [kind,minutes,limit] of [['quick',51,59],['full',1172,1440]]) {
  test(kind+' fits setup, grading and every matched case inside its elapsed budget',()=>{
    const rows=schedule(kind), plan={rows,clock:clock(kind,0)}, projection=estimate(rows);
    let now=budget[kind].setupSeconds*1000;
    for (const row of rows) {
      assert(fits(plan,row,now));
      now+=(row.seconds+row.overheadSeconds)*1000;
    }
    assert.equal(now,minutes*60000);
    assert.equal(now,projection.plannedSeconds*1000);
    assert(now<plan.clock.targetAt);
    assert.equal(plan.clock.deadline,limit*60000);
    assert(!fits(plan,rows[0],plan.clock.targetAt));
    assert(!fits(plan,rows[1],plan.clock.deadline-rows[1].seconds*1000));
    assert.equal(fits(plan,rows[1],plan.clock.targetAt),kind==='full');
  });
}

test('QUICK rejects over-budget additions before launch',()=>{
  for (const control of controls) assert.throws(()=>schedule('quick',{control}),/time budget/);
  for (const fixture of ['maintenance','ordinary75',...Object.keys(problems)]) {
    assert.throws(()=>schedule('quick',{fixture}),/time budget/);
  }
  const rows=schedule('quick'), plan={rows,clock:clock('quick',0)};
  assert(!fits(plan,rows[0],2900000));
  assert(fits(plan,rows[1],2900000));
});

test('expired partial reports keep missing cases unmeasured',()=>{
  const rows=schedule('quick');
  const result=score({kind:'quick',execution:'live',rows,builds:{base:{},candidate:{}},clock:clock('quick',0)},[]);
  assert.equal(result.decision,'inconclusive');
  assert.match(markdown(result),/Insufficient time/);
  assert(result.rows.every(r=>r.status==='unattempted' && r.checks===undefined));
  const partial=score({kind:'quick',execution:'live',rows,builds:{base:{},candidate:{}},clock:clock('quick',0)},
    [{id:rows[0].id,status:'interrupted',complete:false}]);
  assert.equal(partial.outOfTime,false,'Reviewing an interrupted campaign later must not add a timeout');
});

test('a resumed campaign keeps the original deadline, even across preflight failures',()=>{
  const dir=scratch(),file=name=>path.join(dir,name);
  const storage={file,read:n=>JSON.parse(fs.readFileSync(file(n))),save:(n,v)=>fs.writeFileSync(file(n),JSON.stringify(v),{flag:'wx'})};
  const first=campaignClock('quick',0,storage);
  assert.deepEqual(campaignClock('quick',4000000,storage),first);
  assert.throws(()=>campaignClock('full',1,storage),/type changed/);
  assert.throws(()=>clock('quick',2,1),/Invalid/);
  assert.throws(()=>watch(first.deadline),/exhausted/);
  fs.writeFileSync(file('plan.json'),'{}');
  fs.renameSync(file('clock.json'),file('missing.json'));
  assert.throws(()=>campaignClock('quick',1,storage),/missing/);
});

test('deadline interrupts a blocked synchronous command in a disposable process',()=>{
  const modulePath=JSON.stringify(require.resolve('../matched/deadline.cjs'));
  const source='require('+modulePath+').watch(Date.now()+1000);' +
    'require("node:child_process").execFileSync(process.execPath,["-e","console.log(process.pid);setTimeout(()=>{},10000)"],' +
    '{stdio:"inherit",windowsHide:true})';
  const r=spawnSync(process.execPath,['-e',source],{encoding:'utf8',windowsHide:true,timeout:7000});
  assert.ifError(r.error);
  assert.match(r.stdout.trim(),/^\d+$/);
  assert.throws(()=>process.kill(Number(r.stdout),0),{code:'ESRCH'});
  assert.equal(r.stderr,'');
  assert.notEqual(r.status,0);
});
