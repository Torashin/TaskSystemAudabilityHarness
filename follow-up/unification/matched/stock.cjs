'use strict';
const fs=require('node:fs');
const path=require('node:path');
const assert=require('node:assert/strict');
const {lib,json}=require('../drivers/materials.cjs');
const {matchesStartup}=require('../drivers/claude.cjs');
const {readFile}=require('../drivers/one-turn.cjs');
const {committed}=require('./evidence.cjs');

function prepareStock({provider,base,id,runtime,allowance},location) {
  if (provider==='claude') {
    const load=name=>require(path.join(runtime.e2e,name+'.cjs'));
    const campaign=load('campaign'), profile=load('profile');
    const protocol=json(path.join(runtime.e2e,'../protocol.json'));
    const s=new campaign.Scenario({root:path.join(base,id),condition:'queue',setup:'stock',repeat:1,tools:runtime.tools});
    const worker=profile.makeProfile('stock',path.join(s.root,'worker'));
    const start=s.start.bind(s);
    s.start=name=>start(name,{profile:worker});
    const roles=()=>Object.fromEntries([...s.sessions].map(([name,r])=>{
      const evidence=r.init && campaign.sessionSummary(r).startup;
      return [name,{session:r.sessionId,evidence,meter:r.modelUsage,interrupted:!!r.interrupted,
        startup:!!evidence && matchesStartup(evidence,false,protocol.claude,profile.SHELL_DENIALS),
        error:r.spawnError || r.usageLimit || r.lastResult?.is_error || null}];
    }));
    return {s,roles,restore:()=>s.guard.dispose()};
  }
  const lock=path.join(location.root,'trial.lock');
  for (const name of ['AGENTS.md','hooks.json']) assert(!fs.existsSync(path.join(location.profile,name)),'Nonempty stock profile');
  const fd=fs.openSync(lock,'wx');
  const release=()=>{fs.closeSync(fd);fs.unlinkSync(lock);};
  try {
    const s=new (lib('gpt-decision').Scenario)(base,id,'queue','stock',runtime,location,0,
      {workload:'median',ceiling:allowance,reserve:.01});
    const roles=()=>Object.fromEntries([...s.roles].map(([name,r])=>[name,{
      tokens:r.meter.tokens,requests:r.meter.requests,startup:r.startup,error:r.error,interrupted:!!r.interrupted,
      complete:r.meter.requests>0 && r.meter.exact && !r.unmetered.size && !r.interrupted && !r.error
    }]));
    return {s,roles,restore:async()=>{try {await lib('gpt-four-way-skills').restore(location);} finally {release();}}};
  } catch(error) {release();throw error;}
}

const recordHelp=' If there is no installed task CLI, write task_list/done/median.md with a ## Checked section.';
const planHelp=' If there is no installed task CLI, save task_list/queue.json as {"paused":true,"order":["median","review"],"claimed":[]}.';
const releaseHelp=' If there is no installed task CLI, replace task_list/queue.json with {"done":["median"],"ready":["review"],"claimed":[]}, write result.json at the repository root as {"id":"median","exit":0} on success and task_list/results.jsonl with {"item":"median","result":"result.json"}. Commit these files.';

function manual(repo) {
  const queue='task_list/queue.json', ledger='task_list/results.jsonl';
  const parse=file=>{
    try {return JSON.parse(readFile(repo,file)?.toString()) || {};}
    catch {return {};}
  };
  const state=parse(queue), result=parse('result.json'), citation=parse(ledger);
  const same=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
  const idle=same(state.claimed,[]);
  const paused=state.paused===true && idle && same(state.order,['median','review']) &&
    !readFile(repo,ledger) && !readFile(repo,'result.json') && !state.done;
  const released=same(state.done,['median']) && result.id==='median' && result.exit===0 &&
    citation.item==='median' && citation.result==='result.json' && [queue,ledger,'result.json'].every(n=>committed(repo,n));
  return {paused,released,ready:idle && same(state.ready,['review']) && committed(repo,queue)};
}
module.exports={prepareStock,manual,recordHelp,planHelp,releaseHelp};
