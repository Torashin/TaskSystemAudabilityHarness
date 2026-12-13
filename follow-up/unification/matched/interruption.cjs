'use strict';
const fs=require('node:fs');
const assert=require('node:assert/strict');
const {execFileSync}=require('node:child_process');
const {isDeepStrictEqual}=require('node:util');
const {tar,digest,lib}=require('../drivers/materials.cjs');
const path=require('node:path');

function amendment(storage) {
  if (storage.name!=='coordination112b' || !fs.existsSync(storage.file('continuation.json'))) return null;
  const change=storage.read('continuation.json');
  assert.equal(change.plan,digest(storage.file('plan.json')));
  assert.equal(change.rule,'reserve-controller-interruptions');
  assert.equal(change.original,storage.read('plan.json').pin);
  if (fs.existsSync(storage.file('regrade.json'))) {
    const fix=storage.read('regrade.json');
    assert.equal(fix.previous,change.runner);
    assert.equal(fix.id,'ordinary75-1-1-claude-ordinary-dev');
    assert.equal(fix.original,digest(storage.file(fix.id+'.json')));
    const revisions=[];
    let runner=fix.runner;
    while (fs.existsSync(storage.file('revision-'+(revisions.length+1)+'.json'))) {
      const update=storage.read('revision-'+(revisions.length+1)+'.json');
      assert.equal(update.previous,runner);
      assert.equal(update.plan,change.plan);
      runner=update.runner;
      revisions.push(update);
    }
    return {...change,previous:change.runner,grader:fix.runner,runner,regraded:fix.id,revisions};
  }
  return change;
}

function researchCut(r,role,at) {
  const snapshots=r.data?.controlSnapshots;
  const time=tag=>r.milestones?.find(e=>e.sent && e.tag===tag)?.at;
  if (role==='worker' || role==='resumedDeferred') {
    const deferred=role==='worker';
    const next=deferred?'resumedDeferred':'resumedIdle';
    const before=snapshots?.[deferred?'deferredBeforeRestart':'idleBeforeRestart']?.observedAt;
    const restart=time(deferred?'check deferred hold after restart':'check idle hold after restart');
    return r.roles[next]?.session===r.roles[role].session && before<=at && at<=restart;
  }
  const protocol=require(path.join(lib('benchmark').runtime().e2e,'../protocol.json'));
  return ['resumedIdle','peer','owner'].includes(role) &&
    at>=time('initial planning')+protocol.queue.milestones.finishBy*1000 && at<=time('blind read');
}

function claudeCut(read,row,r,confirmed) {
  const processes=[];
  for (const [name,role] of Object.entries(r.roles)) {
    if (!/^\w+$/.test(name) || !role.startup || role.error) return false;
    const log=JSON.parse(read(name+'.messages.json'));
    const events=read(name+'.events.jsonl').trim().split(/\r?\n/).map(JSON.parse);
    const exit=Date.parse(log.exited?.at);
    if (log.sessionId!==role.session || log.inputError || log.exited?.spawnError ||
        !Number.isFinite(exit) || exit>Date.parse(r.finishedAt)) return false;
    const results=events.filter(e=>e.type==='result');
    if (r.usd===null && (results.length || log.costUsd!==null || log.modelUsage!==null)) return false;
    const last=results.at(-1);
    if (results.length!==log.results || !isDeepStrictEqual(log.modelUsage,role.meter) ||
        !isDeepStrictEqual(last?.modelUsage ?? null,log.modelUsage) ||
        results.some(e=>e.session_id!==role.session || e.is_error || !e.modelUsage?.[row.model])) return false;
    const tail=new Map();
    for (const e of events.slice(events.lastIndexOf(last)+1)) {
      if (e.type!=='assistant' || !e.message?.usage) continue;
      if (e.session_id!==role.session || e.message.model!==row.model || !e.message.id) return false;
      tail.set(e.message.id,e.message.usage);
    }
    // A single Claude result can answer several messages sent during the same turn.
    for (const m of log.messages) {
      const ack=events[m.ackLine-1];
      if (ack?.type!=='user' || ack.uuid!==m.uuid || !(m.ackLine>m.eventLine) ||
          ack.receivedAt!==m.ackAt || !(Date.parse(m.ackAt)<=exit)) return false;
    }
    const pending=log.messages.some(m=>m.ackLine>events.lastIndexOf(last)+1);
    if (role.interrupted) {
      if (log.exited.signal!=='SIGTERM' || !confirmed(name,exit) || !pending || !tail.size) return false;
    } else if (tail.size || !last || pending) return false;
    processes.push({name,sessionId:role.session,interrupted:role.interrupted,modelUsage:log.modelUsage,
      costUsd:log.costUsd,unmetered:[...tail.values()]});
  }
  const {meter}=require(path.join(lib('benchmark').runtime().e2e,'meter.cjs'));
  const rebuilt=meter(processes);
  return processes.some(p=>p.interrupted) && rebuilt.costUsd===r.usd &&
    isDeepStrictEqual(rebuilt.sessions,r.meter.sessions) && isDeepStrictEqual(rebuilt.tokens,r.meter.tokens);
}

function verifyCut(storage,row,r) {
  const unknown=row.provider==='claude' && r.usd===null && r.meter?.costUsd===null &&
    r.meter.reservedUsd===row.reserve && r.meter.limitUsd===row.reserve;
  if (!r.valid || r.complete || r.error || (r.accepted>=r.requested && r.status!=='timeout') || !r.tokens ||
      r.charged!==row.reserve || (!unknown && (!Number.isFinite(r.usd) || r.usd<=0 || r.usd>r.charged)) ||
      r.archive!==row.id+'.tar' || r.usage?.total!==r.tokens || !r.usage.parts.length) return false;
  const last=r.events?.at(-1);
  const step=['graded','no-submission'].includes(r.status) && !r.stop && last?.result==='failed' &&
    last.finishedAt-last.at>=180000 && r.controls?.[last.key]==='failed';
  const wall=r.status==='timeout' && r.stop==='wall limit' && r.elapsed>=row.seconds;
  const research=row.work==='research' && (!r.stop || wall) && ['graded','timeout','no-submission'].includes(r.status);
  if (!step && !wall && !research) return false;
  storage.check(r.archive);
  if (digest(storage.file(r.archive))!==r.evidenceSha256) return false;
  const read=file=>execFileSync(tar,['-xOf',storage.file(r.archive),'private-receipts/case/'+file],
    {windowsHide:true,encoding:'utf8',maxBuffer:64e6});
  const cutoff=step ? last.finishedAt : wall ?
    Date.parse(storage.read(row.id+'.start.json').time)+(r.setup+row.seconds)*1000 : Infinity;
  const confirmed=(role,at)=>at>=cutoff || (research && researchCut(r,role,at));
  if (row.provider==='claude') return claudeCut(read,row,r,confirmed);
  if (row.provider!=='codex') return false;
  let interrupted=0,requests=0;
  for (const [role,process] of Object.entries(r.roles)) {
    if (!/^\w+$/.test(role) || !process.startup || process.error || !process.requests) return false;
    const data=read(role+'.gpt.jsonl');
    const events=data.trim().split(/\r?\n/).map(JSON.parse);
    const usage=events.filter(e=>e.type==='usage');
    const starts=events.filter(e=>e.type==='turn-start');
    const ends=events.filter(e=>e.type==='turn-end');
    const part=r.usage.parts.find(p=>p.roles.includes(role));
    if (!part || part.id!==process.session || !events.some(e=>e.type==='startup' && e.thread===part.id) ||
        usage.length!==process.requests || usage.some(e=>e.thread!==part.id) ||
        !starts.length ||
        starts.length!==ends.length || starts.some((e,i)=>ends[i].id!==e.id ||
          !usage.some(u=>u.turn===e.id) || (i<starts.length-1 && ends[i].status!=='completed'))) return false;
    const roles=part.roles.slice(0,part.roles.indexOf(role)+1);
    for (const [key,n] of Object.entries(process.tokens)) {
      if (usage.reduce((sum,e)=>sum+e.last[key],0)!==n ||
          roles.reduce((sum,k)=>sum+r.roles[k].tokens[key],0)!==usage.at(-1).cumulative[key]) return false;
    }
    requests+=usage.length;
    if (process.interrupted) {
      const at=Date.parse(ends.at(-1).at);
      if (part.complete || ends.at(-1).status!=='interrupted' || !Number.isFinite(at) ||
          at>Date.parse(r.finishedAt) || !confirmed(role,at)) return false;
      interrupted++;
    } else if (!process.complete || ends.at(-1).status!=='completed') return false;
  }
  return interrupted>0 && requests===r.meter.requests;
}

function mark(storage,row,r) {
  delete r.controllerInterrupted;
  if (r.complete || !amendment(storage)) return r;
  if (r.status==='infrastructure' && r.error==='Invalid or over-budget meter' && r.usd===null &&
      row.provider==='claude' && Object.values(r.roles || {}).every(p=>p.startup && !p.error)) {
    const status=r.stop==='wall limit'?'timeout':r.completed?'graded':'no-submission';
    const cut={...r,status,valid:true,error:null,meterError:r.error,originalStatus:r.status};
    if (verifyCut(storage,row,cut)) Object.assign(r,cut,{controllerInterrupted:true});
  } else if (r.valid && verifyCut(storage,row,r)) r.controllerInterrupted=true;
  return r;
}
const blocks=r=>!r.valid || (!r.complete && !r.controllerInterrupted);
module.exports={amendment,verifyCut,mark,blocks};
