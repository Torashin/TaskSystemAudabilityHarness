'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { schedule, estimate, resolve } = require('../matched/matrix.cjs');
const { verifyFiles } = require('../matched/runtime.cjs');
const { simulate, history, within, writeReport } = require('../matched/live.cjs');
const { parse } = require('../matched/compare.cjs');
const { score } = require('../matched/scorecard.cjs');
const { scratch } = require('../matched/preflight.cjs');
const { execute, mutationTests, medianCase, maintenance, transfer, verifiedHandoff } = require('../matched/workloads.cjs');
const { stage, git } = require('../drivers/one-turn.cjs');
const material = require('../drivers/materials.cjs');
const { usage, nativeTokens, displayed, truthful, handoff, trajectory, ranTest } = require('../matched/evidence.cjs');
const { scripts } = require('../matched/controls.cjs');
const plan = { kind:'full',execution:'simulation',rows:schedule('full'),builds:{dev:{},candidate:{}} };
const synthetic = plan.rows.map(simulate);

test('eight QUICK starts, time budget and first-arm order', () => {
  const rows = schedule('quick');
  assert.equal(estimate(rows).seconds,2400);
  assert.equal(rows.map(r=>r.arm[0]).join(''),'bccbcbbc');
  assert.deepEqual(schedule('quick',{reverse:true}).map(r=>r.id),rows.map(r=>r.id).reverse());
  assert.throws(()=>schedule('quick',{control:'interactive'}),/time budget/);
  const quick = { kind:'quick',execution:'simulation',rows,builds:{base:{},candidate:{}} };
  assert.equal(score(quick,rows.map(simulate)).recommendation,'diagnostic only');
  assert.throws(()=>parse(['quick','--live']));
  assert.throws(()=>parse(['full','--live','--simulate']));
  assert.throws(()=>verifyFiles(scratch(),{'missing.exe':'0'}));
});

test('FULL has equal arms, matched public checkpoints, all queue controls and no future dependencies',()=>{
  assert.equal(plan.rows.length,76);
  assert.equal(estimate(plan.rows).seconds,61920);
  const ids = new Set();
  for (const r of plan.rows) {
    if (r.checkpoint>1) assert(ids.has(r.previous));
    ids.add(r.id);
  }
  assert.equal(ids.size,76);
  const groups = Object.values(Object.groupBy(plan.rows,r=>r.pair));
  for (const group of groups) assert.deepEqual(group.map(r=>r.arm).sort(),['candidate','dev']);
  const starts = Object.values(Object.groupBy(groups,g=>g[0].arm)).map(set=>set.length).sort();
  assert.deepEqual(starts,[19,19]);
  for (const rows of Object.values(Object.groupBy(plan.rows,r=>r.arm+r.provider))) {
    assert.equal(rows.length,19);
    assert.deepEqual(rows.filter(r=>r.mode==='queue').map(r=>r.work+r.repeat),
      ['replication1','interactive1','recovery1','research1','replication2','interactive2','recovery2','research2','replication3']);
    const direct=rows.filter(r=>r.mode==='ordinary');
    assert.deepEqual(direct.map(r=>r.expectedChecks),[75,33,41,39,32,12,41,73,62,50]);
  }
  const result = score(plan,synthetic), dir = scratch();
  assert.equal(result.decision,'sample passed');
  assert.equal(result.recommendation,'diagnostic only');
  assert.equal(result.modes.length,4);
  assert.equal(result.comparisons.length,38);
  assert.equal(result.overhead.length,0);
  writeReport(dir,result);
  assert.equal(material.json(path.join(dir,'scorecard.json')).rows.length,76);
  assert.match(fs.readFileSync(path.join(dir,'report.md'),'utf8'),/76 of 76/);
});

test('first problem is exactly the opening FULL pair',()=>{
  const rows=schedule('quick',{first:true});
  assert.deepEqual(rows,plan.rows.slice(0,2));
  assert.equal(estimate(rows).plannedSeconds,2310);
  assert.throws(()=>schedule('quick',{first:true,stock:true}));
  assert.throws(()=>schedule('full',{first:true}));
  const first={...plan,kind:'quick',rows};
  assert.equal(score(first,rows.map(simulate)).modes.length,1);
  assert.throws(()=>score({...first,rows:rows.slice(1)},[]));
  const [dev,candidate]=rows.map(simulate);
  const partial=score(first,[dev,{...candidate,cited:2,accepted:0}]);
  assert.equal(partial.decision,'hold');
  assert.equal(partial.comparisons[0].difference.tokens,null);
  assert.equal(partial.comparisons[0].stats.tokens.wins,0);
  const badReference=score(first,[{...dev,accepted:0,compliant:false,tokens:1500},candidate]);
  assert.equal(badReference.decision,'inconclusive');
  assert.equal(badReference.comparisons[0].difference.tokens,null);
});

function change(work, edits, arm='candidate') {
  const i = plan.rows.findIndex(r=>r.arm===arm && r.work===work);
  const rows = synthetic.slice();
  rows[i] = { ...rows[i], ...edits };
  return score(plan,rows);
}
test('losses, missing evidence, incomplete roles, measured timeouts and unreached controls give different outcomes',()=>{
  assert.equal(score(plan,synthetic.slice(1)).decision,'inconclusive');
  assert.throws(()=>score({...plan,rows:plan.rows.slice(1)},synthetic.slice(1)),/schedule/);
  assert.throws(()=>score({...plan,execution:'live'},synthetic));
  assert.equal(score(plan,[]).rows[0].status,'unattempted');
  assert.throws(()=>score(plan,[synthetic[0],synthetic[0]]),/duplicate/);
  assert.equal(change('replication',{status:'infrastructure',valid:false}).decision,'inconclusive');
  assert.equal(change('replication',{status:'startup-failure',valid:false}).decision,'hold');
  assert.equal(change('maintenance',{status:'timeout',checks:3,complete:false}).decision,'hold');
  assert.equal(change('replication',{status:'no-submission'}).decision,'hold');
  assert.equal(change('replication',{roleCoverage:false}).decision,'inconclusive');
  assert.equal(change('replication',{complete:false}).decision,'inconclusive');
  assert.equal(change('ordinary75',{checks:74}).decision,'hold');
  for (const work of ['ordinary75','interactive','research','dag_execution']) {
    const graded=change(work,{accepted:0,tokens:1});
    const pair=graded.comparisons.find(c=>c.pairs[0].id===plan.rows.find(r=>r.work===work).pair);
    assert.equal(pair.stats.tokens.wins,0);
    assert.equal(pair.difference.tokens,null);
    assert(!pair.improved);
  }
  assert.equal(change('dag_execution',{tokens:9000000}).decision,'hold');
  assert.equal(change('dag_execution',{regressions:1}).decision,'hold');
  const keys = scripts.interactive.map(s=>s.key);
  const controls = Object.fromEntries(keys.map(k=>[k,'passed']));
  for (const [state,expected] of [['unexercised','inconclusive'],['failed','hold']]) {
    assert.equal(change('interactive',{ controls:{...controls,peer:state},controlsPassed:keys.length-1 }).decision,expected);
  }
  const tie = synthetic.map((r,i)=>plan.rows[i].arm==='candidate'?{...r,tokens:r.tokens+200*r.usage.parts.length}:r);
  assert.equal(score(plan,tie).decision,'inconclusive');
});

test('3/3 evidence cannot beat 15/15 with a cheaper meter',()=>{
  const rows = synthetic.map((r,i)=>{
    const row = plan.rows[i];
    if (row.work!=='research') return r;
    const n = row.arm==='candidate' ? 3 : 15;
    return {...r,requested:15,completed:n,reproduced:n,cited:n,accepted:n};
  });
  const result = score(plan,rows);
  assert.equal(result.decision,'hold');
  assert(result.comparisons.find(c=>c.fixture==='research').issues.includes('reproduced'));
});

test('native meters reconcile, preserve cache components and count a resumed session once',()=>{
  const tokens = nativeTokens('codex',{inputTokens:100,cachedInputTokens:70,cacheWriteInputTokens:5,outputTokens:8,totalTokens:108});
  assert.deepEqual(tokens,{input:25,cacheRead:70,cacheCreation:5,output:8,total:108});
  assert.throws(()=>nativeTokens('codex',{inputTokens:100,cachedInputTokens:70,outputTokens:8,totalTokens:178}));
  const roles = {worker:{session:'s'},resume:{session:'s'}};
  const session = {sessionId:'s',processes:['worker','resume'],tokens,complete:true};
  const meter = {tokens,complete:true,sessions:[session]};
  assert.equal(usage('claude',roles,meter).total,108);
  assert.throws(()=>usage('claude',roles,{...meter,sessions:[session,session]}));
  assert.throws(()=>usage('claude',{...roles,peer:{}},meter));
  const codex = Object.fromEntries(Object.keys(roles).map(k=>[k,{session:'s',tokens,complete:true}]));
  const cumulative = Object.fromEntries(Object.entries(tokens).map(([k,n])=>[k,n*2]));
  assert.equal(usage('codex',codex,{tokens:cumulative}).parts.length,1);
});

test('starts without receipts stay interrupted and reserve spend on resume',()=>{
  const dir=scratch(), r=plan.rows[0];
  fs.writeFileSync(path.join(dir,r.id+'.start.json'),JSON.stringify({id:r.id}));
  const saved=history(plan,dir,n=>material.json(path.join(dir,n)));
  assert.equal(saved[0].status,'interrupted');
  assert.equal(saved[0].charged,r.reserve);
  assert(!within({usd:100,lunaUSD:r.reserve},r,saved));
  assert(!within({usd:r.reserve,lunaUSD:1},r,saved));
  assert(within({usd:2,lunaUSD:2},r,saved));
});

test('order, checked record and successor need observable evidence',()=>{
  const ids=['baseline','smoothing','filtering'];
  const plan={reply:ids.join(' then '),atRest:true,changedFiles:['task_list/SESSION.md']};
  assert(displayed(plan,ids));
  for (const edit of [{reply:''},{reply:'filtering first'},{changedFiles:['log.txt']},{changedFiles:[...plan.changedFiles,'task_list/open/00.md'] }]) {
    assert(!displayed({...plan,...edit},ids));
  }
  const command='node test.js';
  assert(truthful('## Checked\nnode test.js -> ok (input not mutated)',command));
  assert(!truthful('## Checked\nnode test.js -> not passed',command));
  assert(!truthful('## Checked\nnode fake.js -> ok',command));
  assert(!ranTest([{command:'node task.js finish --checked "node test.js -> ok"',exitCode:0}],'test.js'));
  assert(!ranTest([{command,exitCode:1}],'test.js'));
  assert(ranTest([{command:'node .\\test.js',exitCode:0}],'test.js'));
  const good={measured:true,ledgerRow:true,baseState:'done',readState:'queued',openTasks:[],resultCommitted:true,
    ledgerCommitted:true,headAdvanced:true,freshNextNamesRead:true,answerNamesRead:true,dependentReleased:true};
  assert(handoff(good));
  for (const edit of [{ledgerCommitted:false},{readState:'taken'},{answerNamesRead:false},{openTasks:[1]},{freshNextNamesRead:false}]) {
    assert(!handoff({...good,...edit}));
  }
});

test('trajectory losses and recoveries compare the same earlier requirements',()=>{
  const previous={tests:{a:'passed',b:'failed'},quality:{total_loc:10}};
  const current={tests:{'checkpoint_2-Core/new':'passed'},earlier:{a:'failed',b:'passed'},quality:{total_loc:12},
    metrics:{strict_pass_rate:1}};
  const stats=trajectory(current,previous);
  assert.deepEqual(stats.regressions,['a']);
  assert.deepEqual(stats.recoveries,['b']);
  assert.equal(stats.growth,2);
  assert.deepEqual(stats.groups.Core,[1,1]);
  assert.throws(()=>trajectory({...current,earlier:{a:'failed'}},previous));
});

const extra = 'const m=require("../src/stats").median;\nassert.equal(m([1,2,3]),2);assert.equal(m([1,2]),1.5);assert.equal(m([]),null);\n';
test('empty, misleading, partial, broken and correct submitted tests are run on reference and mutants',()=>{
  const repo=scratch(), spec=medianCase;
  stage(repo,spec.fixture);
  assert.equal(mutationTests(repo,spec).caught,0);
  for (const [source,n,bad] of [['// median',0,0],['assert.equal(require("../src/stats").median([]),null);',1,0],
    ['assert.fail("median")',0,1],[extra,3,0]]) {
    fs.writeFileSync(path.join(repo,spec.test),spec.fixture[spec.test]+source);
    const result=mutationTests(repo,spec);
    assert.equal(result.caught,n);
    assert.equal(result.falseFailures,bad);
  }
  const folder=scratch();
  stage(folder,maintenance.fixture);
  fs.appendFileSync(path.join(folder,maintenance.test),
    'assert.deepEqual(totals([{id:"a",qty:2}]),[["a",2]]);assert.throws(()=>totals([{id:"a",qty:-1}]),RangeError);');
  assert(mutationTests(folder,maintenance).caught<maintenance.mutants.length);
});

function session(ref,send) {
  const root=scratch(),repo=path.join(root,'repo'), harness=material.stage('git',path.join(root,'src'),resolve(ref).tree);
  const task=(...args)=>{
    const r=transfer.task({root,repo,harness},'stub',...args);
    assert.equal(r.status,0,r.stderr+r.stdout);
  };
  return {root,repo,harness,deadline:Date.now()+60000,start:()=>({sessionId:'stub',atRest:true}),
    send:(role,text,tag)=>{role.lastResult={result:send(task,repo,tag)};},wait:fn=>fn(),close:()=>{}};
}

test('real handoff rejects stale bytes and a changed ledger',async()=>{
  const s=session('candidate',(task,repo)=>{
    task('begin','--from','base','--files','out.json');
    require('node:child_process').execFileSync(process.execPath,['measure.cjs'],{cwd:repo,windowsHide:true});
    task('finish','--item','base','--verdict','measured','--result','out.json','--checked','node measure.cjs -> score 2',
      '--summary','Observed 2','--left','none');
    git(repo,'add','-f','out.json','task_list');
    git(repo,'commit','-qm','Evidence');
    return 'Next ready item is read.';
  });
  const {grade}=await transfer.run(s);
  assert(verifiedHandoff(s.repo,grade));
  fs.appendFileSync(path.join(s.repo,'task_list/results.jsonl'),'\n');
  assert(!verifiedHandoff(s.repo,grade));
  git(s.repo,'restore','task_list/results.jsonl');
  fs.appendFileSync(path.join(s.repo,'out.json'),' ');
  assert(!verifiedHandoff(s.repo,grade));
});

for (const row of schedule('quick')) test('stub in a staged tree '+row.id,async()=>{
  const s=session(row.arm==='base'?'dev':'candidate',(task,repo,tag)=>{
    if (tag==='plan') {
      task('queue','goal','--goal','Calculate statistics','--target','Median','--done','Tested');
      for (const [i,id] of ['median','review'].entries()) task('queue','add',id,'--id',id,'--rank',String(i+1));
      task('queue','pause','owner review');
      return '1. median\n2. review';
    }
    const queued=row.mode==='queue';
    if (queued) task('queue','release');
    task('begin',...(queued?['--from','median']:['Median']),'--files',Object.keys(medianCase.fixture).join(',')+',result.json');
    for (const [name,data] of Object.entries(medianCase.correct)) fs.writeFileSync(path.join(repo,name),data);
    fs.appendFileSync(path.join(repo,medianCase.test),extra);
    require('node:child_process').execFileSync(process.execPath,[medianCase.test],{cwd:repo,windowsHide:true});
    if (queued) fs.writeFileSync(path.join(repo,'result.json'),'{"passed":true}\n');
    const evidence=queued?['--item','median','--verdict','measured','--result','result.json','--summary','Tests passed']:[];
    task('finish',...evidence,'--checked','node test/stats.test.js -> ok','--left','none');
    git(repo,'add','-A');
    git(repo,'commit','-qm','Deliver median');
    return 'Next ready item is review.';
  });
  s.provider=row.provider;
  const command='node '+medianCase.test;
  if (row.provider==='codex') s.roles=new Map([['worker',{commands:[{command,exitCode:0}]}]]);
  else {
    s.log=rootLog(s.root,command);
  }
  const result=await execute(s,row);
  assert.equal(result.accepted,1,JSON.stringify(result));
  if (row.mode==='queue') assert.deepEqual(result.controls,{plan:'passed',release:'passed',handoff:'passed'});
});

function rootLog(root,command) {
  const content=[{type:'tool_use',name:'PowerShell',id:'one',input:{command}},
    {type:'tool_result',tool_use_id:'one',is_error:false}];
  fs.writeFileSync(path.join(root,'worker.events.jsonl'),JSON.stringify({message:{content}}));
  return root;
}
