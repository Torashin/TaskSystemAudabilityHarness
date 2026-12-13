'use strict';
const assert=require('node:assert/strict');
const {fixture}=require('./fixture.cjs');
const {inventory}=require('../../benchmark-playground/builds.cjs');
const {prepare,defaults,execute}=require('../../benchmark-playground/run.cjs');
const {builds}=inventory();
for(const mode of ['ordinary','queue']){
  const {base}=fixture();
  const draft=prepare({...defaults(builds),mode},builds);
  const report=execute(base,draft,builds);
  assert.equal(report.attempts.find(a=>a.error)?.error,undefined);
  assert.equal(new Set(report.attempts.map(a=>a.result.fixtureHash)).size,1);
  assert.equal(report.attempts.length,3);
  assert.ok(report.attempts.every(a=>a.result.task&&a.result.diff&&a.result.instructionBytes));
  assert.ok(report.attempts.every(a=>a.result.actions.some(k=>k.includes('Handover'))));
  if(mode==='queue')assert.ok(report.attempts.every(a=>a.result.board));
  console.log(mode,'three isolated installations passed',base+'/kept-data/playground-'+report.id+'/report.json');
}
