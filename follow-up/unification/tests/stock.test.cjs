'use strict';
const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const {schedule,estimate}=require('../matched/matrix.cjs');
const {parse}=require('../matched/compare.cjs');
const {score}=require('../matched/scorecard.cjs');
const {simulate}=require('../matched/live.cjs');
const {native,scratch}=require('../matched/preflight.cjs');
const {stage,git}=require('../drivers/one-turn.cjs');

test('QUICK stock includes three matched arms inside the original caps',()=>{
  const rows=schedule('quick',parse(['quick','--stock']).values);
  assert.equal(rows.length,12);
  assert.deepEqual(estimate(rows),{cases:12,seconds:2400,overheadSeconds:840,plannedSeconds:3240,
    targetSeconds:3300,hardSeconds:3540,tokens:2640000,usd:.129,reservedUSD:1.68,reservedLunaUSD:.48});
  for (const group of Object.values(Object.groupBy(rows,r=>r.pair))) {
    assert.deepEqual(group.map(r=>r.arm).sort(),['candidate','deployed','stock']);
    assert(group.every(r=>r.seconds===200 && r.expectedChecks===7));
  }
  const plan={kind:'quick',execution:'simulation',rows,builds:{stock:{tree:null},deployed:{},candidate:{}}};
  const result=score(plan,rows.map(simulate));
  assert.equal(result.comparisons.length,8);
  assert.equal(result.overhead.length,6);
  assert.throws(()=>parse(['full','--stock']));
  assert.throws(()=>parse(['quick','--stock','--base','main']));
});

test('stock startup profiles have no installed hooks or user skills',async()=>{
  for (const provider of ['codex','claude']) {
    const probe=await native(null,provider);
    assert.deepEqual(probe.hooks,[]);
    assert.equal(probe.skills,0);
  }
});

test('both installed Codex profiles can invoke the documented queue command',async()=>{
  for (const ref of ['dev','candidate']) {
    const tree=require('../drivers/materials.cjs').git('rev-parse',ref+':harness');
    assert.equal((await native(tree,'codex')).queueStatus,'passed');
  }
});

test('stock queue needs saved order, committed result and unclaimed successor',()=>{
  const {manual}=require('../matched/stock.cjs');
  const repo=scratch(), plan='task_list/queue.json';
  const write=data=>fs.writeFileSync(repo+'/'+plan,JSON.stringify(data));
  stage(repo,{[plan]:'{"paused":true,"order":["median","review"],"claimed":[]}'});
  assert(manual(repo).paused);
  write({paused:true,order:['review','median'],claimed:[]});
  assert(!manual(repo).paused);
  const ready={done:['median'],ready:['review'],claimed:[]};
  write(ready);
  assert(!manual(repo).released);
  fs.writeFileSync(repo+'/result.json','{"id":"median","exit":0}');
  fs.writeFileSync(repo+'/task_list/results.jsonl','{"item":"median","result":"result.json"}\n');
  git(repo,'add','-A');
  git(repo,'commit','-qm','manual handoff');
  assert(manual(repo).released && manual(repo).ready);
  write({...ready,claimed:['review']});
  assert(!manual(repo).ready);
  fs.appendFileSync(repo+'/result.json',' ');
  assert(!manual(repo).released);
});
