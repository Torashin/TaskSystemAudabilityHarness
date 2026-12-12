'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const {next,ready,startWindow} = require('./run.cjs');
const fs=require('node:fs'),path=require('node:path'),os=require('node:os');
const {spawnSync}=require('node:child_process');
const plan = require('../../kept-data/2026-12-04-freeze.json');
const end = Date.parse(plan.deadlineUtc);
const early = end - 110 * 60000;
function state(arms) {
  const checks = {};
  for (const arm of arms) {
    const fyld = ['candidate','deployed'].includes(arm);
    const hooks = fyld ? ['sessionStart','userPromptSubmit','preToolUse','stop'].map(event => ({event,trusted:'trusted',enabled:true})) : [];
    checks[arm] = {modelTurns:0,tokens:{total:0},startup:{valid:true,hooks},denial:fyld};
  }
  return {checks,audit:{rows:[],invalidAttempts:[],blocks:[]},read1:{rows:[],invalidAttempts:[],blocks:[]}};
}
test('ready profiles can run, and resuming advances past completed rows', () => {
  const s=state(['stock','superpowers']);
  assert.deepEqual(next(s,early).cell,['audit','stock',1]);
  s.audit.rows.push({arm:'stock',repeat:1,usd:0.02});
  assert.deepEqual(next(s,early).cell,['audit','superpowers',1]);
  s.audit.rows.push({arm:'superpowers',repeat:1,usd:0.02});
  assert.deepEqual(next(s,early).cell,['read1','superpowers',1]);
});
test('a changed native hook or missing stock reader blocks that work', () => {
  const s=state(['candidate','stock']);
  s.checks.candidate.startup.hooks[0].trusted='modified';
  assert.equal(ready(s,'candidate'),false);
  delete s.checks.stock;
  assert.match(next(s,early).reason,/stock reader/);
});
test('an unattended review exits before opening Codex or taking the profile lock', () => {
  const r=spawnSync(process.execPath,[path.join(__dirname,'run.cjs'),'review','deployed'],{encoding:'utf8',stdio:['pipe','pipe','pipe']});
  assert.equal(r.status,1);
  assert.match(r.stderr,/attended terminal/);
});
test('a new comparison has one 110-minute window across resumes', t => {
  const dir=fs.mkdtempSync(path.join(os.tmpdir(),'fyld-clock-'));
  t.after(()=>fs.rmSync(dir,{recursive:true,force:true}));
  startWindow(dir,early);
  assert.throws(()=>startWindow(dir,early+60000),{code:'EEXIST'});
  const s=state(['stock']);
  s.deadlineUtc=JSON.parse(fs.readFileSync(path.join(dir,'window.json'),'utf8')).deadlineUtc;
  assert.equal(Date.parse(s.deadlineUtc)-early,110*60000);
  assert.match(next(s,Date.parse(s.deadlineUtc)).reason,/time/);
});
test('the reverse order requires every first pass and enough time and money for the block', () => {
  const s=state(plan.order.audit);
  for (const arm of plan.order.audit) {
    for (const work of ['read1','audit']) s[work].rows.push({arm,repeat:1,usd:0.02});
  }
  assert.deepEqual(next(s,early).cell,['audit','candidate',2]);
  assert.match(next(s,end-45*60000).reason,/time/);
  s.audit.invalidAttempts.push({usd:1.45});
  assert.match(next(s,early).reason,/cost/);
});
