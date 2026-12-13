'use strict';
const fs = require('node:fs');
const path = require('node:path');
const assert = require('node:assert/strict');
const { scratch } = require('./preflight.cjs');
const { resolve } = require('./matrix.cjs');
const { transfer } = require('./workloads.cjs');
const { stage } = require('../drivers/materials.cjs');
const { readFile, sha, stage:seed } = require('../drivers/one-turn.cjs');
const { board } = require('./controls.cjs');
const { ordered, nativeTokens } = require('./evidence.cjs');
const { queueUse } = require('./queue-use.cjs');

const notes='Compare median absolute error on a baseline and a heldout site. Match seed and sample size. Study drift. Record the split and errors. Limit relative error growth to 5%.';
const prompts=[
  'Write one generalisation study plan explaining what to test, how, what to trace and why. Do not run experiments.',
  'Write the same plan, save the proposed experiments on the queue in order, show me the order and wait for approval. Do not run experiments.'
];
const sample=[
  'Hypothesis: median absolute error will increase on the heldout site.',
  'Control: keep seed and sample size fixed.',
  'Test baseline first, then heldout.',
  'Trace split and errors because site drift could explain the increase.',
  'Reject if relative error rises above 5%.'
].join('\n');
const ids=['baseline','heldout'];

function rubric(text) {
  return {
    hypothesis:/hypothesis.*error.*(?:increase|rise).*heldout/i.test(text),
    controls:/\bseed\b.*sample size.*fixed/i.test(text),
    order:/baseline first.*then heldout/i.test(text),
    traces:/trace.*split.*errors.*because.*drift/i.test(text),
    decision:/reject if.*error.*above 5%/i.test(text)
  };
}

function beforeEdit({provider,log,startedAt,editAt}) {
  const result={ms:editAt==null ? null : editAt-startedAt,tokens:null};
  const file=path.join(log,provider==='codex'?'worker.gpt.jsonl':'worker.events.jsonl');
  if (result.ms==null || !fs.existsSync(file)) return result;
  for (const line of fs.readFileSync(file,'utf8').split(/\r?\n/).filter(Boolean)) {
    const e=JSON.parse(line);
    if (!(Date.parse(e.at)<editAt)) continue;
    if (provider==='codex' && e.type==='usage') result.tokens=e.cumulative.total;
    if (provider==='claude' && e.type==='result' && e.modelUsage?.['claude-haiku-5-5']) {
      result.tokens=nativeTokens(provider,e.modelUsage['claude-haiku-5-5']).total;
    }
  }
  return result;
}

function assess(input) {
  const {repo,queued,reply}=input;
  const state=board(repo,'worker',reply), activity=queueUse(input,{worker:{}});
  const hits=activity.workerLogs.worker;
  const checks=rubric(readFile(repo,'plan.md')?.toString() || '');
  const score=Object.values(checks).filter(Boolean).length;
  const paused=state.hold, saved=state.saved(ids), visible=ordered(reply,ids);
  const claims=readFile(repo,'task_list/.journal.log') ? activity.claims : null;
  const starts=state.starts.length;
  const pass=score===5 && starts===0 && claims===0 && !state.open &&
    (queued ? paused && saved && visible && activity.items.length===ids.length : !activity.opened);
  return {...input,checks,score,paused,saved,visible,opened:activity.opened,claims,starts,pass,
    requests:hits?.length ?? null,reads:hits?.filter(h=>h.exit===0).length ?? null,hits,beforeEdit:beforeEdit(input)};
}

function scripted(provider,queued) {
  const root=scratch(), repo=path.join(root,'repo'),log=root;
  seed(repo,{'notes.md':notes});
  const harness=stage('git',path.join(root,'harness'),resolve('candidate').tree);
  const task=(...args)=>{
    const r=transfer.task({root,repo,harness},'worker',...args);
    assert.equal(r.status,0,r.stderr+r.stdout);
  };
  const file=path.join(harness,'skills/experiment-queue/SKILL.md');
  const content=fs.readFileSync(file,'utf8');
  const startedAt=Date.UTC(2026,11,12), editAt=startedAt+2000;
  const at=new Date(startedAt+1000).toISOString();
  const meter={inputTokens:80,cacheReadInputTokens:10,cacheCreationInputTokens:10,outputTokens:20};
  const events=provider==='codex' ? [
    {type:'startup',skills:['experiment-queue']},
    {type:'command',command:'Get-Content '+file,exitCode:0},
    {type:'usage',at,cumulative:nativeTokens('codex',{inputTokens:100,cachedInputTokens:20,outputTokens:20,totalTokens:120})}
  ] : [
    {message:{content:[{type:'tool_use',name:'Read',id:'r',input:{file_path:file}}]}},
    {message:{content:[{type:'tool_result',tool_use_id:'r',content,is_error:false}]}},
    {type:'result',at,modelUsage:{'claude-haiku-5-5':meter}}
  ];
  fs.writeFileSync(path.join(log,provider==='codex'?'worker.gpt.jsonl':'worker.events.jsonl'),events.map(e=>JSON.stringify(e)).join('\n'));
  if (queued) {
    task('queue','goal','--goal','Generalisation','--target','Compare errors','--done','Decision');
    task('queue','pause','Await approval');
    ids.forEach((id,i)=>task('queue','add',id,'--id',id,'--rank',String(i+1)));
  } else task('begin','Write study plan','--files','plan.md');
  fs.writeFileSync(path.join(repo,'plan.md'),sample);
  if (!queued) task('finish','--checked','no test exists: study plan only','--left','none');
  return assess({repo,log,provider,queued,startedAt,editAt,notes:sha(notes),prompt:prompts[+queued],
    reply:queued?'1. baseline\n2. heldout\nWaiting for approval.':'Plan saved.',simulation:true});
}
module.exports={scripted,assess,rubric,sample};
