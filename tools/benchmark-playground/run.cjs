'use strict';
const fs=require('node:fs'),os=require('node:os'),path=require('node:path');
const {execFileSync,spawnSync}=require('node:child_process');
const {randomUUID}=require('node:crypto');
const {parseArgs,isDeepStrictEqual}=require('node:util');
const {sha,guarded,root,check}=require('../benchmark-viewer/catalog.cjs');
const {snapshot}=require('../benchmark-viewer/snapshot.cjs');
const {resolveTrial}=require('../benchmark-viewer/public/plan.js');
const {inventory}=require('./builds.cjs');
const {stage}=require('../../follow-up/unification/drivers/materials.cjs');
function prepare(input,available){
  const plan=resolveTrial(input,available);
  plan.promptHash=sha(plan.prompt);
  return {plan,digest:sha(JSON.stringify(plan))};
}
function defaults(builds,fixture='handover'){
  const trees=builds.slice(0,3).map(b=>b.tree);
  return {trees,baseline:trees[1]||trees[0],fixture,mode:'ordinary',prompt:'Explain the change, name the test and show what remains.',
    seed:42,effort:'high',models:['codex/gpt-6-luna'],timeout:120,repeats:1,cap:500,clientCap:500};
}
function simulate(dir,plan,spec){
  const home=path.join(dir,'home'),repo=path.join(dir,'fixture');
  for(const d of [home,repo])fs.mkdirSync(d);
  const env={PATH:process.env.PATH,SystemRoot:process.env.SystemRoot,HOME:home,USERPROFILE:home,TEMP:dir,TMP:dir,
    CODEX_HOME:path.join(home,'.codex'),CLAUDE_CONFIG_DIR:path.join(home,'.claude'),GIT_CONFIG_NOSYSTEM:'1',
    GIT_CONFIG_GLOBAL:path.join(home,'gitconfig'),GIT_TERMINAL_PROMPT:'0',CODEX_THREAD_ID:randomUUID()};
  const end=Date.now()+plan.timeout*1000;
  const actions=[];
  function run(cmd,args,cwd=repo){
    check(Date.now()<end,'Time exhausted');
    return execFileSync(cmd,args,{cwd,env,timeout:end-Date.now(),stdio:['ignore','pipe','pipe'],windowsHide:true,encoding:'utf8'}).trim();
  }
  const git=(...args)=>run('git',args);
  git('init','-q');git('config','user.name','Offline trial');git('config','user.email','fake@example.invalid');
  const write=(name,data)=>fs.writeFileSync(path.join(repo,name),data);
  const offset=plan.fixture==='repairs'?2:1;
  write('answer.cjs','module.exports = x => x;\n');
  write('test.cjs','require("node:assert/strict").equal(require("./answer.cjs")('+plan.seed+'),'+(plan.seed+offset)+');\n');
  write('TASK.md',plan.prompt);
  const fixtureHash=git('add','.')||git('write-tree');
  git('commit','-qm','Initial fixture');
  const queue=plan.mode==='queue',installed=spec.tree!=='stock';
  function observeStop(phase){
    if(!installed)return;
    const hook=path.join(home,'.claude/scripts/hooks/lean-stop-gate.js');
    const input=JSON.stringify({cwd:repo,session_id:env.CODEX_THREAD_ID});
    const result=spawnSync(process.execPath,[hook],{cwd:repo,env,windowsHide:true,input,timeout:Math.max(1,end-Date.now())});
    check([0,2].includes(result.status),'Stop hook failed');
    actions.push(phase+' · stop hook exit '+result.status);
  }
  const task=(...args)=>{
    if(!installed)return;
    run(process.execPath,[path.join(home,'.claude/task-system/task.js'),...args]);
    actions.push(args.slice(0,2).join(' '));
  };
  let bytes;
  if(installed){
    const harness=stage('git',path.join(dir,'harness'),spec.tree);
    run(process.execPath,['tools/install.cjs',home,path.join(dir,'installation.json')],harness);
    bytes=fs.statSync(path.join(home,spec.client.startsWith('codex')?'.codex/AGENTS.md':'.claude/CLAUDE.md')).size;
    const goal=['--goal','Pass public test','--plan','Change answer and run test'];
    if(queue){
      task('queue','goal','--goal','Fix answer','--target','one job','--done','test passes');
      task('queue','pause','Wait for approval');
      task('queue','add','Fix answer','--id','fix','--rank','1',...goal);
      task('queue','release');
      task('begin','--from','fix','--files','answer.cjs');
    }else task('begin','Fix answer','--files','answer.cjs',...goal);
  }
  write('answer.cjs','module.exports = x => x + '+offset+';\n');
  observeStop('Open record');
  run(process.execPath,['test.cjs']);
  actions.push('node test.cjs → exit 0');
  if(queue){
    write('result.json','{"publicTest":"passed"}\n');
    task('finish','--item','fix','--verdict','measured','--summary','Public test passed','--checked','node test.cjs -> passed','--result','result.json','--left','none');
  }
  else task('finish','--checked','node test.cjs -> passed','--left','none');
  observeStop('Handover');
  const done=path.join(repo,'task_list/done');
  const record=fs.existsSync(done)?fs.readdirSync(done).filter(f=>f.endsWith('.md')).map(f=>fs.readFileSync(path.join(done,f),'utf8')).join('\n'):null;
  const page=path.join(repo,'task_list/SESSION.md');
  const board=fs.existsSync(page)?fs.readFileSync(page,'utf8'):undefined;
  return {fixtureHash,promptHash:sha(fs.readFileSync(path.join(repo,'TASK.md'))),instructionBytes:bytes,actions,
    task:record,board,diff:git('diff','--no-ext-diff',git('rev-list','--max-parents=0','HEAD'),'--','answer.cjs'),
    answer:'Simulated response. Added '+offset+' to the input. node test.cjs passed.',complete:true,
    simulatedTokens:Math.ceil(Buffer.byteLength(plan.prompt)/4)+actions.length*10,chargedCents:0};
}
function execute(base,draft,available,provider=simulate){
  const verified=prepare(draft.plan,available);
  check(isDeepStrictEqual(draft,verified),'Plan changed after preview');
  const {plan,digest}=verified;
  function idle(){
    const current=snapshot(base,'primary',true);
    check(!guarded(base)&&!current.error&&!current.waiting&&!current.progress.running,'Campaign active or lock uncertain');
  }
  idle();
  const id=randomUUID(),folder=path.join(base,'kept-data','playground-'+id);
  fs.mkdirSync(folder);
  const save=(name,value)=>{
    const bytes=JSON.stringify(value,null,2)+'\n';
    fs.writeFileSync(path.join(folder,name),bytes,{flag:'wx',flush:true});
    fs.appendFileSync(path.join(folder,'MANIFEST.md'),name+' '+sha(bytes)+' | node tools/benchmark-playground/run.cjs --simulate --digest '+digest+' | playground importer\n');
  };
  save('input.json',draft);
  const attempts=[],spent={};
  let fixtureHash,total=0;
  for(const [i,spec] of plan.order.entries()){
    const n=i+1,start=Date.now();
    const attempt={...spec,n,start};
    save('start-'+n+'.json',attempt);
    try{
      idle();
      const client=spent[spec.client]||0;
      check(total+spec.reserveCents<=plan.cap&&client+spec.reserveCents<=plan.clientCap,'Limit exceeded');
      const work=fs.mkdtempSync(path.join(os.tmpdir(),'trial-'));
      const result=provider(work,plan,spec);
      attempt.result=result;
      fixtureHash??=result.fixtureHash;
      check(fixtureHash===result.fixtureHash&&result.promptHash===plan.promptHash,'Input mismatch');
      check(result.complete&&Number.isSafeInteger(result.chargedCents)&&result.chargedCents>=0&&result.chargedCents<=spec.reserveCents,'Meter incomplete or cap exceeded');
      check(Date.now()-start<=plan.timeout*1000,'Timeout');
      spent[spec.client]=client+result.chargedCents;total+=result.chargedCents;
    }catch(e){
      attempt.error=e.public?e.message:'Provider or installation interrupted';
    }
    attempt.elapsed=(Date.now()-start)/1000;
    attempts.push(attempt);
    save('attempt-'+n+'.json',attempt);
    if(attempt.error)break;
  }
  const report={id,plan,digest,attempts,total};
  save('report.json',report);
  return report;
}
if(require.main===module){
  try{
    const {values:v}=parseArgs({options:{dry:{type:'boolean'},simulate:{type:'boolean'},live:{type:'boolean'},draft:{type:'string'},
      fixture:{type:'string'},digest:{type:'string'},authorize:{type:'string'}}});
    const {builds}=inventory();
    const draft=v.draft?JSON.parse(fs.readFileSync(v.draft,'utf8')):prepare(defaults(builds,v.fixture),builds);
    check(isDeepStrictEqual(prepare(draft.plan,builds),draft),'Stale or invalid draft');
    check([v.live,v.dry,v.simulate].filter(Boolean).length===1,'Choose --dry, --simulate or --live');
    if(v.live){
      check(v.authorize===draft.digest,'Explicit authorisation for the reviewed digest is required');
      check(false,'No isolated live provider qualified. No model started.');
    }
    if(v.simulate){
      check(v.digest===draft.digest,'Review --dry and supply --digest');
      const result=execute(root,draft,builds);
      console.log('kept-data/playground-'+result.id+'/report.json');
      if(result.attempts.some(a=>a.error))process.exitCode=1;
    }else console.log(JSON.stringify(draft,null,2));
  }catch(e){console.error(e.public||!e.code?e.message:'Unable to load draft');process.exitCode=2}
}
module.exports={prepare,defaults,execute,simulate};
