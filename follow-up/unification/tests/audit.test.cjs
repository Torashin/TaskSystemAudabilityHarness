'use strict';
const assert=require('node:assert/strict');
const test=require('node:test');
const {audit,recompute,overlaps}=require('../../../tools/audit-matched.cjs');
const {fixture}=require('../matched/replication.cjs');

test('measure active worker overlap independently of case order and skip unfinished rounds',()=>{
  const windows=new Map([['a',[500,2500]],['b',[100,1500]],['c',[3000,4000]]]);
  assert.deepEqual(overlaps([['a','b'],['a','c'],['b','d']],windows),
    [{ids:['a','b'],seconds:1},{ids:['a','c'],seconds:0}]);
});

test('independent evidence review recovers both historical handover failures and checks each meter',()=>{
  const result=audit('replication111a');
  assert.equal(result.sessions,5);
  assert.equal(result.totals.total,2606133);
  assert.deepEqual(result.rows.map(({details:d})=>[d.citations,d.correct,d.page,d.unclaimed,d.reader]),
    [[3,true,false,false,false],[3,true,false,true,true]]);
  assert.deepEqual(audit('median110a').totals,{input:228325,cacheRead:3371325,cacheCreation:112860,output:61348,total:3773858});
});

test('a corrected page can coexist with a failed handover and an interrupted meter',()=>{
  const {rows}=audit('coordination112b'), first=rows[0];
  assert.deepEqual(rows[8].details.blankSummaries,['baseline']);
  assert.deepEqual(rows[11].details.blankSummaries,['baseline']);
  assert.deepEqual(rows[10].details.verified,['baseline']);
  assert.equal(rows[12].details.duration,720.004);
  assert.equal(first.complete,false);
  assert.equal(first.tokens.total,1606449);
  assert.equal(first.details.pageAtResult,false);
  assert.equal(first.details.page,true);
  assert.equal(first.details.unclaimed,true);
  assert.equal(first.details.reader,false);
  assert.equal(first.accepted,0);
});

test('independent scoring excludes the invalid setting on all three input variants',()=>{
  for (const n of [1,2,3]) {
    const {files,expected}=fixture(n);
    const inputs=Object.fromEntries(['north','south'].map(site=>[site,JSON.parse(files[site+'.input'])]));
    assert.deepEqual(recompute(inputs).answer,expected);
    inputs.north.settings[expected.winner].errors.fill(9);
    assert.notEqual(recompute(inputs).answer.winner,expected.winner);
  }
});
