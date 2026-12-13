'use strict';
// Offline only. Rebuild a bare object store without trusting archived config, paths, links or hooks.
const fs=require('node:fs'),os=require('node:os'),path=require('node:path');
const {execFileSync}=require('node:child_process');
const {root,checked,check,sha,guarded}=require('./catalog.cjs');
const {snapshot,inspect}=require('./snapshot.cjs');
const {snapshotAt}=require('../../harness/checks/structure.cjs');
const {clean,prose}=require('./explain.cjs');
const code=/\.(?:c?js|mjs|jsx|tsx?|py)$/i;
function restore(data){
  const tmp=fs.mkdtempSync(path.join(os.tmpdir(),'review-'));
  const archive=path.join(tmp,'copy.tar'),repo=path.join(tmp,'objects.git');
  fs.writeFileSync(archive,data,{flag:'wx'});
  check(sha(fs.readFileSync(archive))===sha(data),'Archive copy changed');
  const run=(program,args,cwd=tmp)=>execFileSync(program,args,{cwd,windowsHide:true,stdio:['ignore','pipe','pipe'],timeout:20000,maxBuffer:32e6});
  run('git',['init','--bare','--template=',repo]);
  const prefix='case/repo/.git/';
  const members=run('tar',['-tf',archive]).toString().split(/\r?\n/);
  const entries=members.filter(s=>s.startsWith(prefix));
  const accepted=/^(HEAD|packed-refs|refs\/heads\/[a-zA-Z0-9_-]+|objects\/(?:[a-f0-9]{2}\/[a-f0-9]{38}|pack\/pack-[a-f0-9]{40}\.(?:idx|pack)))$/;
  const names=entries.map(s=>s.slice(prefix.length)).filter(s=>accepted.test(s));
  check(names.length<2000&&names.includes('HEAD')&&new Set(names).size===names.length,'Unsupported Git archive');
  for(const name of names){
    const content=run('tar',['-xOf',archive,prefix+name]);
    const file=path.join(repo,name);
    if(name==='HEAD')check(/^(?:ref: refs\/heads\/[\w-]+|[0-9a-f]{40})\s*$/.test(content.toString()),'Invalid HEAD');
    fs.mkdirSync(path.dirname(file),{recursive:true});
    fs.writeFileSync(file,content);
  }
  const read=name=>members.includes(name)?run('tar',['-xOf',archive,name]).toString():undefined;
  return {repo,read,run};
}
function workerMessage(read){
  for(const file of ['worker.gpt.jsonl','worker.events.jsonl']){
    const data=read('private-receipts/case/'+file);
    if(!data)continue;
    const lines=data.split(/\r?\n/);
    for(let i=lines.length-1;i>=0;i--){
      if(!lines[i])continue;
      const event=JSON.parse(lines[i]);
      const value=event.type==='turn-end'?event.answer:event.type==='result'?event.result:null;
      if(typeof value==='string')return {file,line:i+1,answer:clean(value)};
    }
  }
}
function extract(data,initial){
  check(/^[a-f0-9]{40}$/.test(initial),'Missing initial commit');
  const {repo,read,run}=restore(data);
  const git=(...args)=>run('git',['--no-replace-objects',...args],repo).toString();
  const head=git('rev-parse','HEAD').trim();
  git('merge-base','--is-ancestor',initial,head);
  const paths=git('diff','--no-ext-diff','--name-only','-z',initial,head).split('\0').filter(Boolean);
  const allowed=paths.filter(p=>/^[\w./-]+$/.test(p)&&!p.includes('..')&&!/(?:^|\/)(?:\.|hidden|private|secret|usage)/i.test(p));
  const files=allowed.filter(p=>code.test(p));
  const tasks=allowed.filter(p=>/^task_list\/done\/.*\.md$/.test(p));
  const docs=allowed.filter(p=>!p.startsWith('task_list/')&&p.endsWith('.md'));
  function show(commit,name){
    if(!commit||!git('ls-tree',commit,'--',name))return;
    return clean(git('show',commit+':'+name));
  }
  function sample(names){
    return clean(names.map(name=>show(head,name)).filter(Boolean).join('\n'))||undefined;
  }
  const worker=workerMessage(read);
  const text={worker:worker?.answer,task:sample(tasks),docs:sample(docs),
    diff:files.length?clean(git('diff','--no-ext-diff','--no-textconv',initial,head,'--',...files)):undefined};
  const result=git('log','-1','--format=%H','--','combine.json').trim();
  const page='task_list/SESSION.md';
  const board='case/repo/'+page;
  const final=clean(read(board));
  const results=allowed.filter(p=>/^(north|south|combine)\.json$/.test(p));
  const spans=[...results,...tasks,...docs,...files].slice(0,100).map(name=>{
    const body=show(head,name);
    return {file:name,commit:head,blob:body&&git('rev-parse',head+':'+name).trim(),lines:body?.split('\n').length,
      resultSha256:body&&results.includes(name)?sha(run('git',['show',head+':'+name],repo)):undefined};
  });
  if(worker)spans.push({file:worker.file,line:worker.line});
  const finishChecks=text.task?.split('\n').filter(line=>/^- (?:dead code|complexity share|duplicate blocks|repo structure)/i.test(line));
  return {origin:'Derived',extractor:1,initial,head,spans,text,prose:{worker:prose(text.worker),task:prose(text.task),docs:prose(text.docs)},
    boards:{resultCommit:result||'unknown',atResult:show(result,page),final},
    structure:{initial:snapshotAt(repo,initial,code),final:snapshotAt(repo,head,code),finishChecks,changedTests:files.filter(p=>/test|spec/.test(p))},
    omissions:['Only the last worker answer is selected from logs','Excerpts limited to 24,000 characters after selection','At most 100 repository file spans']};
}
if(require.main===module){
  try{
    const [, ,name,id]=process.argv;
    const v=snapshot(root,name);
    const d=inspect(root,v.campaign,id,v.snapshot);
    const path='kept-data/matched-'+v.campaign+'/'+d.row.id+'.tar';
    const {data,digest}=checked(root,path,128e6);
    check(d.original?.evidenceSha256===digest,'Receipt mismatch');
    const analysis=extract(data,d.identity.initialCommit);
    check(!guarded(root),'Live lock detected');
    console.log(JSON.stringify({campaign:v.campaign,id,digest,...analysis}));
  }catch(e){console.error(e.public?e.message:'Cannot extract verified evidence');process.exitCode=2}
}
module.exports={extract};
