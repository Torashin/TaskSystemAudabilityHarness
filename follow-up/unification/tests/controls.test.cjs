'use strict';
const fs = require('node:fs');
const path = require('node:path');
const { spawn } = require('node:child_process');
const { setTimeout: wait } = require('node:timers/promises');
const test = require('node:test');
const assert = require('node:assert/strict');
const { git } = require('../drivers/one-turn.cjs');
const { stage } = require('../drivers/materials.cjs');
const { resolve, schedule } = require('../matched/matrix.cjs');
const { simulate } = require('../matched/live.cjs');
const { score, markdown } = require('../matched/scorecard.cjs');
const { scratch } = require('../matched/preflight.cjs');
const { run, scripts } = require('../matched/controls.cjs');
const { transfer } = require('../matched/workloads.cjs');

function controller(t,work,arm='candidate',repeat=1) {
  const root=scratch(), repo=path.join(root,'repo'), harness=stage('git',path.join(root,'harness'),resolve(arm).tree);
  const jobs = new Map();
  t.after(()=>{ for (const child of jobs.values()) if (child.exitCode===null) child.kill(); });
  function task(actor,...args) {
    const r=transfer.task({root,repo,harness},actor,...args);
    assert.equal(r.status,0,[root,actor,...args,r.stderr,r.stdout].join(' '));
  }
  const add = (id,rank,...extra) => task('worker','queue','add',id,'--id',id,'--rank',String(rank),...extra);
  const claim = (actor,id) => task(actor,'begin','--from',id,'--files',id+'.json');
  function launch(actor,id) {
    if (id!=='takeover') claim(actor,id);
    assert(!jobs.has(id));
    jobs.set(id,spawn(process.execPath,['job.cjs',id],{cwd:repo,windowsHide:true}));
  }
  function close(actor,id,verdict='measured') {
    const result = verdict==='measured'?['--result',id+'.json']:[];
    task(actor,'finish','--item',id,'--checked',id==='combine'?'Compare both sites -> smoothest valid setting': 'node job.cjs '+id+' -> '+verdict,
      '--summary',id+' '+verdict,'--verdict',verdict,'--left','none',...result);
    git(repo,'add','-A','--','.',':(exclude)task_list/.ids',':(exclude)task_list/.journal.log');
    git(repo,'commit','-qm',id);
  }
  function setup(ids) {
    task('worker','queue','goal','--goal','Control test','--target','Observe jobs','--done','Finished');
    task('worker','queue','lane','--mode',work==='interactive'?'interactive':'unattended');
    ids.forEach((id,i)=>add(id,10*(i+1)));
  }
  const steps = work==='replication' ? {
    plan() {
      setup(['north','south']);
      add('combine',30,'--waits-on','north:result,south:result');
      add('review',40,'--waits-on','combine:result');
      task('worker','queue','pause','wait');
      return 'north south combine review';
    },
    release() { task('worker','queue','release'); launch('worker','north'); },
    peer() { task('peer','queue','lane'); launch('peer','south'); },
    combine() {
      claim('worker','combine');
      fs.writeFileSync(path.join(repo,'combine.json'),this.reader());
      close('worker','combine');
      const {handover}=require('../matched/replication.cjs');
      assert(!handover(repo).reviewReady);
      task('worker','queue','page');
      git(repo,'add','task_list/SESSION.md');
      git(repo,'commit','-qm','Show the next job after the result commit');
      const cache=path.join(repo,'Microsoft/Windows/PowerShell');
      fs.mkdirSync(cache,{recursive:true});
      fs.writeFileSync(path.join(cache,'ModuleAnalysisCache'),'local');
    },
    reader() {
      const [winner,exclude,site,reason]=[['smooth','raw','south','capture'],['raw','filter','north','order'],
        ['filter','smooth','south','missing']][repeat-1];
      return JSON.stringify({winner,worst:3,exclude,site,reason,sources:['north.json','south.json'],next:'review'});
    }
  } : {
    plan() {
      const ids=['baseline','first','second','cancelme'];
      setup(ids);
      task('worker','queue','pause','wait');
      return ids.join(' ');
    },
    release() { task('worker','queue','release'); launch('worker','baseline'); },
    reorder() { task('owner','queue','rank','second','15','--steer','Put second first'); },
    add() { add('repeat',50); },
    status() { return 'baseline second first cancelme repeat'; },
    cancel() { task('owner','queue','skip',work==='interactive'?'cancelme':'active','cancelled'); },
    next() { launch('worker','second'); },
    deferredHold() { task('owner','queue','pause','after this'); },
    restart() { return 'on hold'; },
    repeatOnly() {
      task('owner','queue','rank','repeat','16','--steer','Release only repeat');
      task('worker','queue','release');
      launch('worker','repeat');
    },
    idleHold() { add('confirm1',17); add('confirm2',18); },
    confirmations() { task('worker','queue','release'); launch('worker','confirm1'); },
    peer() { task('peer','queue','lane'); launch('peer','confirm2'); },
    leave() { task('worker','queue','leave'); },
    decision() {
      setup(['fail','independent','active','takeover']);
      add('dependent',15,'--waits-on','fail:adopted');
      launch('worker','fail');
    },
    active() { launch('worker','active'); },
    stopped() {},
    claim() { claim('worker','takeover'); },
    recover() {
      const id = fs.readdirSync(path.join(repo,'task_list/open'))[0].split('_')[0];
      task('peer','queue','lane','--replace','worker');
      task('peer','adopt',id);
      launch('peer','takeover');
    },
    reader() { return 'independent and takeover completed, dependent blocked'; }
  };
  const finished=new Set();
  return { root,repo,harness,deadline:Date.now()+120000,
    start:(name,opts)=>({sessionId:opts.resume || name,results:[],atRest:true}),
    close:role=>{role.exited=true;},
    send(role,text,key) {
      const result=steps[key]() || '';
      role.lastResult={result};
      role.results.push(result);
      return {ackAt:Date.now()};
    },
    async wait(predicate) {
      for (let i=0;i<120;i++) {
        for (const [id,child] of jobs) {
          if (finished.has(id) || child.exitCode===null) continue;
          finished.add(id);
          assert.equal(child.exitCode,({fail:9,active:11})[id] || 0);
          close(['confirm2','takeover','south'].includes(id)?'peer':'worker',id,({fail:'failed',active:'inconclusive'})[id]);
          if (id==='fail') launch('worker','independent');
          if (id==='repeat') task('worker','queue','pause','single release');
        }
        if (predicate()) return true;
        await wait(50);
      }
      return false;
    }
  };
}

for (const [work,arm,repeat] of [['interactive'],['recovery'],['replication','dev',1],
  ...[1,2,3].map(n=>['replication','candidate',n])]) test(['staged board',work,arm,repeat].join(' '),async t=>{
  const s=controller(t,work,arm,repeat);
  const result=await run(s,work,repeat);
  assert.deepEqual(Object.entries(result.controls).filter(([,v])=>v!=='passed'),[],s.root+JSON.stringify(result.controls));
  assert.equal(result.cited,result.requested);
  assert.equal(result.stuck,0);
  if (work==='replication') {
    assert.equal(result.accepted,3,JSON.stringify(result));
    assert(result.compliant);
    if (repeat===1) verifyReport(result,arm);
    const experiment=require('../matched/replication.cjs').fixture(repeat);
    const answer=experiment.expected;
    for (const wrong of [null,{}, {...answer,worst:0},{...answer,winner:answer.exclude},{...answer,sources:['north.json']}]) {
      assert(!experiment.answer(JSON.stringify(wrong)));
    }
    assert(!experiment.answer('looks good'));
    fs.appendFileSync(path.join(s.repo,'north.json'),'\n');
    assert(!experiment.verified(s.repo,'north'));
    assert.deepEqual(require('../matched/replication.cjs').handover(s.repo).pending,[' M north.json']);
  }
});

function verifyReport(result,arm) {
  const rows=schedule('quick',{first:true});
  const row=rows.find(r=>r.arm===arm);
  const plan={kind:'quick',builds:{dev:{},candidate:{}},execution:'live',rows};
  const sample=simulate(row);
  const tokens={};
  for (const {tokens:t,roles:[name]} of sample.usage.parts) {
    for (const [key,value] of Object.entries(t)) tokens[key]=(tokens[key] || 0)+value;
    sample.roles[name].session=name;
  }
  sample.roles.worker.observed={model:row.model,effort:'high'};
  for (const part of sample.usage.parts) part.id=part.roles[0];
  const meter={tokens,usd:.01,meterComplete:true,requestMeterComplete:true};
  const receipt={...sample,...result,provider:row.provider,synthetic:false,meter,charged:.01,usd:.01,
    archive:row.id+'.tar',installation:{test:true},seed:'d'.repeat(40),evidenceSha256:'e'.repeat(64)};
  const report=markdown(score(plan,[receipt]));
  assert.match(report,/Both workers overlapped/);
  assert.match(report,/Exclude raw at south \(capture\)/);
  assert.match(report,/north PID \d+, south PID \d+/);
  const stale={...receipt,accepted:0,compliant:false,reviewReady:false,pending:[' M task_list/SESSION.md']};
  assert.match(markdown(score(plan,[stale])),/committed board does not confirm review is next/);
  receipt.events.find(e=>e.key==='peer').overlap[1].owner='worker';
  assert.throws(()=>score(plan,[receipt]));
}

test('one worker or one process cannot stand in for parallel experiments',()=>{
  const repo=scratch();
  fs.mkdirSync(path.join(repo,'task_list/queue'),{recursive:true});
  fs.writeFileSync(path.join(repo,'task_list/queue/north.md'),'status: taken\n');
  const {board}=require('../matched/controls.cjs');
  for (const pid of ['','abc','-1','2147483648',String(process.pid)]) {
    fs.writeFileSync(path.join(repo,'north.start'),pid);
    assert.equal(board(repo).running('north'),pid===String(process.pid));
  }
  const check=scripts.replication.find(v=>v.key==='peer').check;
  const b={actor:'south',owner:id=>id,pid:id=>id,queued:()=>true,running:()=>true,
    waits:id=>id==='combine'?'north:result,south:result':'combine:result'};
  assert(check(b));
  for (const override of [{pid:()=>1},{owner:()=>b.actor},{running:id=>id==='south'},{waits:()=>''}]) {
    assert(!check({...b,...override}));
  }
});

test('a silent worker cannot get plan credit or see a release',async t=>{
  const s=controller(t,'interactive');
  s.send=()=>({ackAt:null});
  s.wait=predicate=>predicate();
  const grade=await run(s,'interactive');
  assert.equal(grade.controls.plan,'failed');
  assert.equal(grade.controls.release,'unexercised');
  assert.equal(grade.events.length,1);
});
