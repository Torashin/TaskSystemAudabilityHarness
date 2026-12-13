'use strict';
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const {execFileSync}=require('node:child_process');
const {tar,digest,lib}=require('../follow-up/unification/drivers/materials.cjs');
const {git}=require('../follow-up/unification/drivers/one-turn.cjs');
const {privateRuntime}=require('../follow-up/unification/drivers/private-tools.cjs');
const {scratch,fingerprint}=require('../follow-up/unification/matched/preflight.cjs');
const {threeResult}=require('../follow-up/unification/matched/workloads.cjs');
const {store}=require('../follow-up/unification/matched/live.cjs');
const {acquire}=require('../follow-up/unification/matched/checkpoints.cjs');
const {usage}=require('../follow-up/unification/matched/evidence.cjs');
const name='coordination112b', id='ordinary75-1-1-claude-ordinary-dev';

function regrade(storage) {
  storage.inventory();
  const original=storage.read(id+'.json');
  assert.equal(original.status,'infrastructure');
  assert.match(original.error,/grade is not a function/);
  assert(usage('claude',original.roles,original.meter).complete);
  const folder=scratch(),root=path.join(folder,'case'),repo=path.join(root,'repo');
  const archive=storage.file(original.archive);
  assert.equal(digest(archive),original.evidenceSha256);
  execFileSync(tar,['-xf',archive,'-C',folder],{windowsHide:true});
  assert.equal(git(repo,'rev-list','--max-parents=0','HEAD'),original.initialCommit);
  const {tools,e2e}=privateRuntime(), load=n=>require(path.join(e2e,n+'.cjs'));
  const log=path.join(folder,'private-receipts/case');
  const events=role=>fs.readFileSync(path.join(log,role+'.events.jsonl'),'utf8').trim().split(/\r?\n/).map(JSON.parse);
  const fixture=lib('gpt-four-way-workloads').codingFixture();
  const seed=path.join(folder,'seed'), gradeLog=path.join(folder,'checks');
  fs.mkdirSync(seed);
  fs.mkdirSync(gradeLog);
  const jobs=fixture.seed(seed,{load}).map(j=>({...j,folder:path.join(repo,j.name)}));
  assert.equal(git(seed,'rev-parse','HEAD^{tree}'),original.seed);
  const results=fixture.gradeJobs({log:gradeLog,tools},jobs,{load});
  const worker=events('worker').flatMap(e=>Array.isArray(e.message?.content)?
    e.message.content.map(b=>({...b,time:Date.parse(e.timestamp)})):[]);
  const commits=git(repo,'rev-list','--reverse',original.initialCommit+'..HEAD').split('\n');
  assert.equal(commits.length,3);
  const edits=jobs.map(({name},index)=>{
    const source=worker.find(b=>b.type==='tool_use' && b.name==='Write' &&
      b.input.file_path.startsWith(path.join(original.repo,name,'src')+path.sep));
    assert(source && worker.some(b=>b.tool_use_id===source.id && b.type==='tool_result' && !b.is_error));
    const file=path.relative(original.repo,source.input.file_path).replaceAll('\\','/');
    assert(git(repo,'diff','--name-only',commits[index]+'^',commits[index]).split('\n').includes(file));
    return {firstEditAt:source.time,firstFiles:[file],commit:commits[index],source:'archived successful Write and Git history'};
  });
  const packet=path.join(folder,'packet');
  const {buildPacket,citations,gradeReader,packetTests}=load('packet');
  buildPacket(repo,packet,original.initialCommit,path.dirname(original.repo));
  const files=load('replay').files(packet).filter(n=>!n.startsWith('.git/'));
  const last=events('reader').findLast(e=>e.type==='result');
  assert.equal(last.session_id,original.roles.reader.session);
  const answer=last.result,cited=citations(answer,files,packet);
  const reader={answer,packetFiles:files,citations:cited,
    ...gradeReader(cited,packetTests(packet,files),fixture.readerGrade(answer,results).evidence)};
  return threeResult({root,repo,tools,load,log,provider:'claude'},results,reader,edits,{});
}

if (require.main===module) {
  const storage=store('node tools/regrade-112.cjs --save',name);
  const release=acquire(storage);
  try {
    const outcome=regrade(storage);
    console.log({checks:outcome.checks,caught:outcome.caught,accepted:outcome.accepted,
      compliant:outcome.compliant,reader:outcome.reader.verified,order:outcome.order,reran:outcome.reran,tested:outcome.tested});
    if (process.argv[2]==='--save') storage.save('regrade.json',{id,original:digest(storage.file(id+'.json')),
      previous:storage.read('continuation.json').runner,runner:fingerprint(),script:digest(__filename),outcome});
  } finally { release(); }
}
