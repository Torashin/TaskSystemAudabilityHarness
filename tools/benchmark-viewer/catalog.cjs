'use strict';
const path=require('node:path');
const fs=require('node:fs');
const crypto=require('node:crypto');
const sha=data=>crypto.createHash('sha256').update(data).digest('hex');
const root=path.resolve(__dirname,'../..');
const legacy={quick108a:108,quick109a:109,median110a:110,replication111a:111};
const safe=name=>typeof name==='string' && /^[a-z0-9-]{1,40}$/.test(name);
const pick=(data,keys)=>Object.fromEntries(keys.split(' ').filter(k=>data?.[k]!=null && typeof data[k]!=='object').map(k=>[k,data[k]]));
function check(condition,message='Inconsistent checkpoint'){
  if(!condition) throw Object.assign(Error(message),{public:true});
}
function file(base,relative){
  let name=base;
  for(const part of relative.split('/')){
    check(/^[\w.-]+$/.test(part) && !/^\.+$/.test(part),'Unsafe path');
    name=path.join(name,part);
    check(!fs.lstatSync(name,{throwIfNoEntry:false})?.isSymbolicLink(),'Linked path rejected');
  }
  return name;
}
function bytes(base,relative,size=32e6){
  const name=file(base,relative);
  check(fs.statSync(name).size<=size,'File exceeds read limit');
  return fs.readFileSync(name);
}
function json(data){
  try{return JSON.parse(data)}catch{check(false,'Invalid JSON. Waiting for a complete publication.')}
}
function catalog(base=root){
  const index=json(bytes(base,'docs/benchmark-results.json',1e6));
  check(safe(index.primary),'Invalid primary');
  const gaps=[], campaigns=[];
  const names=[index.primary,index.pilot?.name,...(index.historical||[]),...Object.keys(legacy)];
  if(fs.existsSync(file(base,'kept-data/matched-parallel115a/plan.json')))names.push('parallel115a');
  for(const name of new Set(names.filter(Boolean))){
    if(!safe(name)){gaps.push('Unsupported index entry');continue}
    const dir='kept-data/matched-'+name;
    const modern='docs/benchmarks/'+name+'/scorecard.json';
    const old=legacy[name];
    const published=fs.existsSync(file(base,modern));
    if(old && published) gaps.push(name+' has conflicting summaries. Using scorecard.');
    if(!fs.existsSync(file(base,dir+'/plan.json')) && name!==index.primary){
      gaps.push(name+' missing frozen plan');continue;
    }
    campaigns.push({name,dir,role:name==='parallel115a'?'calibration':name===index.primary?'primary':name===index.pilot?.name?'pilot':'history',
      closed:name==='parallel115a'?fs.existsSync(file(base,dir+'/closed.json')):name===index.primary&&index.state==='stopped',
      review:name===index.primary?index.decision:'historical',legacy:published?null:old,
      source:old&&!published?'docs/benchmark-results-'+old+'.json':modern});
  }
  return {schema:1,primary:index.primary,campaigns,gaps};
}
function lock(base,dir){
  try{
    const name=file(base,dir+'/.running');
    if(!fs.existsSync(name))return 'absent';
    const data=json(bytes(base,dir+'/.running',4096));
    return data.pid>0 && Number.isSafeInteger(data.time)?'observed':'unreadable';
  }catch{return 'unreadable'}
}
// A runner can start before a new name reaches the index.
function guarded(base){
  try{
    return fs.readdirSync(file(base,'kept-data')).some(n=>/^matched-/.test(n)&&lock(base,'kept-data/'+n)!=='absent');
  }catch{return true}
}
function checked(base,relative,limit=8e6){
  const data=bytes(base,relative,limit), digest=sha(data);
  const prefix='- ['+relative.slice(10)+']';
  const matches=bytes(base,'kept-data/MANIFEST.md').toString().split(/\r?\n/).filter(l=>l.startsWith(prefix));
  check(matches.length && matches.every(l=>l.split('\x60')[1]===digest),'Missing or conflicting digest');
  return {data,digest};
}
module.exports={root,catalog,file,bytes,json,check,checked,sha,pick,lock,guarded};
