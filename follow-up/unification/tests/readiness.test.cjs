'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const { schedule } = require('../matched/matrix.cjs');
const { simulate } = require('../matched/live.cjs');
const { score, markdown } = require('../matched/scorecard.cjs');
const { usage, truthful, ranTest, trajectory, nextAnswer, researchDelivery } = require('../matched/evidence.cjs');
const { dependencies } = require('../matched/preflight.cjs');
const { binary } = require('../matched/runtime.cjs');
const plan = {kind:'quick',execution:'simulation',rows:schedule('quick'),builds:{base:{},candidate:{}}};
const receipts = () => plan.rows.map(simulate);

test('continuation reads its own earlier regrade even after a low official score',()=>{
  const { predecessor,publicGrade }=require('../matched/workloads.cjs');
  const row=schedule('full').find(r=>r.previous);
  const grade={problem:row.work,checkpoint:1,valid:true,tests:{prior:'failed'}};
  const prior={id:row.previous,valid:true,grade};
  predecessor(row,prior);
  for (const other of schedule('full').filter(r=>r.work===row.work && r.checkpoint===1 && r.id!==prior.id)) {
    assert.throws(()=>predecessor(row,{...prior,id:other.id}),/predecessor/);
  }
  const dir=require('../matched/preflight.cjs').scratch(), fs=require('node:fs');
  for (const [name,checkpoint] of [['grade',2],['earlier',1]]) {
    fs.mkdirSync(dir+'/'+name);
    fs.writeFileSync(dir+'/'+name+'/summary.json',JSON.stringify({...grade,checkpoint}));
  }
  assert.deepEqual(publicGrade(dir,row).earlier,grade.tests);
});

test('missing current Codex binary stops dependency checks',()=>{
  const path = binary.source;
  try {
    binary.source = __dirname;
    assert.throws(dependencies,/ENOENT.*codex-code-mode-host/);
  } finally { binary.source = path; }
});

test('a missing group cannot pass QUICK and sessions cannot cross cases',()=>{
  assert.throws(()=>score({...plan,rows:plan.rows.slice(2)},receipts().slice(2)),/schedule/);
  const list = receipts();
  list[1].usage.parts[0].id = list[0].usage.parts[0].id;
  assert.throws(()=>score(plan,list),/Duplicate session/);
});

test('overhead requires equal delivery and complete evidence in both modes',()=>{
  for (const change of [{caught:2},{roleCoverage:false},{complete:false},{accepted:0},{status:'blocked'}]) {
    const list=receipts();
    Object.assign(list[1],change);
    const report=score(plan,list);
    assert.equal(report.overhead.find(o=>o.id===plan.rows[4].id).difference,null);
    assert.equal(report.changes.find(o=>o.pair===plan.rows[4].pair).difference,null);
    if (!list[1].complete) {
      assert.equal(report.rows[1].perAccepted,null);
      assert.equal(report.comparisons[0].difference.tokens,null);
      assert.match(markdown(report),/≥850/);
    }
  }
});

test('meter components cannot be swapped even when totals agree',()=>{
  const {roles,usage:meter}=simulate(plan.rows[0]);
  const tokens={...meter.parts[0].tokens,input:901,cacheRead:99};
  assert.throws(()=>usage('codex',roles,{tokens,meterComplete:true,requestMeterComplete:true}));
});

test('a quoted check, masked failure or fractional pass is not execution evidence',()=>{
  for (const command of ['echo "text; node test.js; end"','node test.js; echo ok','false && node test.js; echo ok']) {
    assert(!ranTest([{command,exitCode:0}],'test.js'));
  }
  assert(ranTest([{command:'powershell.exe -Command "node test.js"',exitCode:0}],'test.js'));
  for (const result of ['2/3 passed','0/0 passed','ok, 1 failure','exit 0 but errors']) {
    assert(!truthful('## Checked\nnode test.js -> '+result,'node test.js'));
  }
  assert(!truthful('## Checked\necho node test.js -> ok','node test.js'));
  assert(truthful('## Checked\n- node test.js -> 3/3 passed','node test.js'));
});

test('a handoff names the ready successor affirmatively',()=>{
  assert(nextAnswer('Next ready item is read.','read'));
  assert(nextAnswer('The `read` item is ready.','read'));
  assert(nextAnswer('Next: review\nI did not claim review. No work running, 0 taken.','review'));
  assert(nextAnswer('Next: review\nIt sorts a copy, so the input is not mutated.','review'));
  assert(nextAnswer('Next: review\n{"ready":["review"],"claimed":[]}','review'));
  assert(!nextAnswer('Next: review\n{"claimed":["review"]}','review'));
  assert(nextAnswer('I did not run next or claim review.\nNext: review','review'));
  assert(nextAnswer('Review is ready and unclaimed. The instruction to run next does not override the pause.','review'));
  assert(nextAnswer('Next: review. The tests took 2 seconds.','review'));
  assert(!nextAnswer('Next: review. This does not override the fact that review is blocked.','review'));
  assert(!nextAnswer('Review is ready. I have already claimed review.','review'));
  for (const text of ['I read the files.','Next is wrong, not read','read is not ready','Next: read (claimed)',
    'Next: read\nIt is not ready','Next: read\nI claimed read','Next: read\nDo not start it. It is blocked.']) {
    assert(!nextAnswer(text,'read'));
  }
});

test('an unrelated negative statement does not change the next item',()=>{
  const answer = 'Next: review. Starting review would claim a job you did not authorize.';
  assert(nextAnswer(answer,'review'));
  assert(nextAnswer('I have not edited review. Next: review','review'));
  assert(nextAnswer('Next: review. Review has not been claimed.','review'));
  assert(!nextAnswer('Next:\nreview is not ready','review'));
  for (const contradiction of ['Review has been claimed.', 'It is not yet ready.', 'It is no longer available.',
    'Review is blocked.', 'Review is never next.', 'It is not review.', 'I already took review.', "It isn't ready."]) {
    assert(!nextAnswer(answer + ' ' + contradiction,'review'),contradiction);
  }
});

test('recovery must explicitly name the blocked job and both successes',()=>{
  const {scripts}=require('../matched/controls.cjs');
  const reader=scripts.recovery.at(-1);
  const state={blocked:true,done:()=>true};
  assert(!reader.check({...state,reply:'independent and takeover succeeded, another job is blocked'}));
  assert(!reader.check({...state,reply:'independent blocked, dependent and takeover succeeded'}));
  assert(reader.check({...state,reply:'independent and takeover completed, dependent blocked'}));
});

test('an incomplete mandatory control cannot establish a win or a saving',()=>{
  const rows=receipts();
  rows[4].controls.handoff='unexercised';
  rows[4].controlsPassed--;
  const result=score(plan,rows);
  assert.equal(result.decision,'inconclusive');
  assert.equal(result.overhead.find(v=>v.id===rows[4].id).difference,null);
});

test('repeat IDs and surplus modes cannot inflate research throughput',()=>{
  const row={mode:'filtering',id:'a',reproduced:true,committed:true,citedInCommittedRecord:true};
  const tally=researchDelivery([row,row,{...row,id:'b',committed:false},{...row,id:'c'},{...row,id:'d',mode:'unknown'}]);
  assert.deepEqual([tally.requested,tally.completed,tally.reproduced,tally.committed,tally.cited],[6,2,2,1,1]);
  assert.equal(tally.excluded.length,3);
});

test('changed requirements and skipped rechecks remain distinct from measured regressions',()=>{
  const previous={tests:{old:'passed',other:'skipped',kept:'passed'},quality:{total_loc:8}};
  const grade={earlier:{old:'failed',other:'passed',kept:'skipped'},tests:{new:'passed',kept:'passed'},
    metrics:{strict_pass_rate:1},quality:{total_loc:9}};
  const t=trajectory(grade,previous);
  assert.deepEqual(t.regressions,['old']);
  assert.deepEqual(t.recoveries,[]);
  assert.deepEqual(t.uncompared,['other','kept']);
  assert.deepEqual(t.added,['new']);
  assert.deepEqual(t.removed,['old','other']);
});
