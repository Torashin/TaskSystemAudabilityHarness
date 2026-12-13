'use strict';
const {test}=require('node:test');
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const {fixture}=require('./fixture.cjs');
const {defaults,prepare,execute}=require('../../benchmark-playground/run.cjs');
const builds=['a','b','c'].map(tree=>({tree}));
const draft=prepare(defaults(builds),builds);
test('deduplicate, rotate and enforce caps and digest',()=>{
  const repeated=prepare({...defaults(builds),trees:['a','a','b','c'],repeats:2},builds);
  assert.deepEqual(repeated.plan.order.map(o=>o.tree),['a','b','c','b','c','a']);
  assert.throws(()=>prepare({...defaults(builds),cap:1},builds),/cap/);
  assert.throws(()=>prepare({...defaults(builds),clientCap:50},builds),/cap/);
  const changed=structuredClone(draft);changed.plan.prompt+='!';
  assert.throws(()=>execute('',changed,builds),/changed/);
  assert.throws(()=>execute('',draft,builds.slice(0,2)),/unavailable/);
});
test('separate homes and identical input, stop on lock before next provider',()=>{
  const {base,write}=fixture();
  const dirs=new Set();
  const report=execute(base,draft,builds,(dir,plan)=>{
    dirs.add(dir);
    if(dirs.size===2)write('kept-data/matched-other/.running','?');
    return {promptHash:plan.promptHash,fixtureHash:'same',complete:true,chargedCents:5};
  });
  assert.equal(dirs.size,2);
  assert.equal(report.total,10);
  assert.ok(report.attempts[2].error);
  assert.throws(()=>execute(base,draft,builds),/lock/);
});
test('retain partial attempts without retry',()=>{
  for(const provider of [()=>{throw Error()},()=>({complete:false,promptHash:draft.plan.promptHash}),()=>({complete:true,promptHash:draft.plan.promptHash,chargedCents:51})]){
    const {base}=fixture();
    const result=execute(base,draft,builds,provider);
    assert.equal(result.attempts.length,1);
    assert.ok(result.attempts[0].error);
    assert.ok(fs.existsSync(path.join(base,'kept-data','playground-'+result.id,'attempt-1.json')));
  }
});
