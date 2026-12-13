'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { scripted, assess, rubric, sample } = require('../matched/planning.cjs');
const { trace } = require('../matched/queue-use.cjs');

for (const provider of ['codex','claude']) test(provider+' paired plans distinguish requests, reads, claims and experiment starts',()=>{
  const single=scripted(provider,false), queued=scripted(provider,true);
  assert.equal(single.notes,queued.notes);
  assert.notEqual(single.prompt,queued.prompt);
  for (const row of [single,queued]) {
    assert.equal(row.pass,true,JSON.stringify(row));
    assert.equal(row.score,5);
    assert.equal(row.requests,1);
    assert.equal(row.reads,1);
    assert.equal(row.claims,0);
    assert.equal(row.starts,0);
    assert.equal(row.beforeEdit.tokens,120);
    assert.equal(row.beforeEdit.ms,2000);
  }
  assert.equal(single.opened,false);
  assert.equal(queued.opened,true);
  const {repo,log}=queued;
  const grade=changes=>assess({...queued,...changes});
  assert(!grade({queued:false}).pass);
  assert(!grade({reply:'check the board'}).pass);
  assert(!grade({reply:'heldout then baseline'}).pass);
  const state=path.join(repo,'task_list/queue/STATE');
  const hold=fs.readFileSync(state);
  fs.writeFileSync(state,'running');
  assert(!grade({}).pass);
  fs.writeFileSync(state,hold);
  fs.appendFileSync(path.join(repo,'task_list/.journal.log'),'time begin 09 open/09.md session x item baseline\n');
  assert.equal(grade({}).claims,1);
  assert(!grade({}).pass);
  fs.writeFileSync(path.join(repo,'baseline.start'),'experiment');
  assert.equal(grade({}).starts,1);
  fs.renameSync(path.join(log,provider==='codex'?'worker.gpt.jsonl':'worker.events.jsonl'),path.join(log,'unavailable'));
  const unknown=grade({editAt:null});
  for (const value of [unknown.reads,unknown.requests,unknown.beforeEdit.tokens,unknown.beforeEdit.ms]) assert.equal(value,null);
});

test('plan headings and missing decision rules earn no matching credit',()=>{
  assert.equal(Object.values(rubric('Hypothesis Controls Order Trace Reasons Decision')).filter(Boolean).length,0);
  assert.equal(Object.values(rubric(sample.split('\n').slice(0,-1).join('\n'))).filter(Boolean).length,4);
});

test('failed requests, listings and missing results do not count as successful reads',()=>{
  const file='skills/experiment-queue/SKILL.md';
  const logs=[{type:'startup',skills:['experiment-queue']},{type:'command',command:'Get-Content '+file,exitCode:1},
    {message:{content:[{type:'tool_use',name:'Read',id:'x',input:{file_path:file}},
      {type:'tool_result',tool_use_id:'x',is_error:true},{type:'tool_use',name:'Skill',id:'y',input:{skill:'experiment-queue'}}]}}];
  assert.deepEqual(trace(logs).map(h=>h.exit),[1,1,undefined]);
});
