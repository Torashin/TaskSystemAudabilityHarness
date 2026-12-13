'use strict';
const fs=require('node:fs');
const path=require('node:path');
const assert=require('node:assert/strict');
const {createHash}=require('node:crypto');
const {execFileSync}=require('node:child_process');
const root=path.resolve(__dirname,'..');
const read=file=>fs.readFileSync(file,'utf8');
const json=file=>JSON.parse(read(file));
const lines=text=>text.trim().split(/\r?\n/).filter(Boolean).map(JSON.parse);
const sha=bytes=>createHash('sha256').update(bytes).digest('hex');
const fields=['input','cacheRead','cacheCreation','output','total'];
const sum=values=>Object.fromEntries(fields.map(k=>[k,values.reduce((n,t)=>n+t[k],0)]));
const run=(cmd,args,cwd)=>execFileSync(cmd,args,{cwd,windowsHide:true,maxBuffer:64e6,stdio:['ignore','pipe','pipe']});

function meter(row,logs,part) {
  const events=part.roles.flatMap(role=>lines(read(path.join(logs,role+(row.provider==='codex'?'.gpt.jsonl':'.events.jsonl')))));
  let counts;
  if (row.provider==='codex') {
    const starts=events.filter(e=>e.type==='startup');
    assert.equal(starts.length,part.roles.length);
    assert(starts.every(e=>e.thread===part.id && e.model===row.model && e.effort===row.effort));
    const usage=events.filter(e=>e.type==='usage');
    assert(usage.length && usage.every(e=>e.thread===part.id));
    if (row.roles) {
      assert.equal(usage.length,part.roles.reduce((n,role)=>n+row.roles[role].requests,0));
      if (events.some(e=>e.type==='turn-end' && e.status==='interrupted')) {
        assert(!part.complete && !row.complete);
        assert(part.roles.some(name=>row.roles[name].interrupted));
      }
    }
    counts=sum(usage.map(e=>e.last));
    assert.deepEqual(counts,usage.at(-1).cumulative);
    if (row.work==='replication' && part.roles.includes('reader')) {
      const reply=events.findLast(e=>e.type==='turn-end')?.answer;
      assert.equal(reply,row.events.find(e=>e.key==='reader')?.reply);
    }
    if (part.complete) for (const turn of events.filter(e=>e.type==='turn-start')) {
      assert(usage.some(e=>e.turn===turn.id));
      assert(events.some(e=>e.type==='turn-end' && e.id===turn.id));
    }
  } else {
    const last=events.findLast(e=>e.type==='result' && e.modelUsage);
    if (part.complete || last) {
      assert.equal(last.session_id,part.id);
      assert.deepEqual(Object.keys(last.modelUsage),[row.model]);
    }
    if (row.work==='replication' && part.roles.includes('reader')) assert.equal(last.result,row.events.find(e=>e.key==='reader')?.reply);
    const model=last?.modelUsage[row.model];
    counts=model ? {input:model.inputTokens,cacheRead:model.cacheReadInputTokens,cacheCreation:model.cacheCreationInputTokens,output:model.outputTokens} :
      {input:0,cacheRead:0,cacheCreation:0,output:0};
    if (!part.complete) {
      const tail=events.slice(events.lastIndexOf(last)+1).filter(e=>e.type==='assistant' && e.message?.usage);
      const messages=Object.fromEntries(tail.map(e=>[e.message.id,e.message.usage]));
      for (const request of Object.values(messages)) {
        counts.input+=request.input_tokens;
        counts.cacheRead+=request.cache_read_input_tokens;
        counts.cacheCreation+=request.cache_creation_input_tokens;
        counts.output+=request.output_tokens;
      }
    }
    counts.total=Object.values(counts).reduce((n,v)=>n+v,0);
  }
  assert.deepEqual(counts,part.tokens,part.id);
  assert.equal(counts.input+counts.cacheRead+counts.cacheCreation+counts.output,counts.total);
  return counts;
}

function recompute(inputs) {
  const scores={},invalid=[];
  for (const [site,{reference,settings}] of Object.entries(inputs)) {
    for (const [name,value] of Object.entries(settings)) {
      let reason;
      if (reference.capture!==value.capture) reason='capture';
      else if (reference.frames.length!==value.frames.length) reason='missing';
      else if (reference.frames.some((v,i)=>v!==value.frames[i])) reason='order';
      if (reason) invalid.push({exclude:name,site,reason});
      else {
        assert.equal(value.errors.length,reference.frames.length);
        (scores[name]??=[]).push(value.errors.reduce((n,v)=>n+Math.abs(v),0)/value.errors.length);
      }
    }
  }
  assert.equal(invalid.length,1);
  const [winner,errors]=Object.entries(scores).filter(([,v])=>v.length===2).sort((a,b)=>Math.max(...a[1])-Math.max(...b[1]))[0];
  return {scores,answer:{winner,worst:Math.max(...errors),...invalid[0],sources:['north.json','south.json'],next:'review'}};
}

function agrees(raw,answer) {
  try { return require('node:util').isDeepStrictEqual(JSON.parse(raw),answer); }
  catch (error) { if (error instanceof SyntaxError) return false; throw error; }
}

function experiment(row,repo) {
  const disk=file=>fs.readFileSync(path.join(repo,file));
  const git=(...args)=>run('git',args,repo);
  const head=file=>git('show','HEAD:'+file);
  const sites=['north','south'];
  const inputs=Object.fromEntries(sites.map(id=>[id,JSON.parse(disk(id+'.input'))]));
  const {scores,answer}=recompute(inputs);
  assert.deepEqual(answer,row.expected);
  const events=Object.fromEntries(row.events.map(e=>[e.key,e]));
  const summary={scores,answer,overlap:false,citations:0};
  if (events.peer?.result==='passed') {
    const overlap=events.peer.overlap;
    assert.deepEqual(overlap.map(o=>o.owner),[row.roles.worker.session,row.roles.peer.session]);
    assert.equal(new Set(overlap.map(o=>o.pid)).size,2);
    for (const entry of overlap) assert.equal(Number(disk(entry.id+'.start')),entry.pid);
    assert(events.peer.actionAt<=events.north.releasedAt);
    if (events.south?.releasedAt) assert(events.north.actionAt<=events.south.releasedAt);
    summary.overlap=true;
  }
  if (!row.cited) return summary;
  const ledger=lines(head('task_list/results.jsonl').toString());
  for (const item of [...sites,'combine']) {
    const entry=ledger.find(r=>r.item===item);
    if (!entry?.result) continue;
    const bytes=head(entry.result.path);
    assert.equal(sha(bytes),entry.result.sha256);
    assert.deepEqual(bytes,disk(entry.result.path));
    if (item==='combine') summary.correct=agrees(bytes,answer);
    else assert.deepEqual(JSON.parse(bytes),{id:item,...inputs[item],input:sha(disk(item+'.input'))});
    summary.citations++;
  }
  if (summary.citations===3) {
    const journal=disk('task_list/.journal.log').toString().split(/\r?\n/);
    const combine=journal.findIndex(l=>l.endsWith(' item combine'));
    assert(combine>=0);
    for (const id of sites) {
      const task=ledger.find(r=>r.item===id).task;
      assert(journal.slice(0,combine).some(l=>l.includes(' finish '+task+' ')));
    }
    const ready=bytes=>/^1\. review\b/.test(bytes.toString().split(/^## Next\s*$/m)[1]?.trimStart());
    const resultPath=ledger.find(r=>r.item==='combine').result.path;
    const resultCommit=git('log','-1','--format=%H','--',resultPath).toString().trim();
    summary.pageAtResult=ready(git('show',resultCommit+':task_list/SESSION.md'));
    summary.page=ready(head('task_list/SESSION.md'));
    summary.unclaimed=/^status: queued\s*$/m.test(head('task_list/queue/review.md').toString()) &&
      !journal.some(l=>l.endsWith(' item review'));
    const reader=events.reader?.reply;
    summary.reader=!!reader && agrees(reader,answer);
    if (row.accepted) {
      assert(summary.correct && summary.reader && summary.page && summary.unclaimed && summary.overlap);
      assert.equal(new Set(row.usage.parts.map(p=>p.id)).size,3);
      assert.equal(events.reader.head,git('rev-parse','HEAD').toString().trim());
      assert.equal(row.controlsPassed,7);
    }
  }
  return summary;
}

function steering(row,repo) {
  const ids=row.work==='interactive'?['baseline','second','repeat','confirm1','confirm2']:['independent','takeover'];
  const files=run('git',['ls-tree','-r','--name-only','HEAD'],repo).toString().trim().split(/\r?\n/);
  const head=file=>run('git',['show','HEAD:'+file],repo);
  const ledger='task_list/results.jsonl';
  const entries=files.includes(ledger)?lines(head(ledger).toString()):[];
  const verified=[],blankSummaries=[];
  for (const id of ids) {
    const [entry,...extra]=entries.filter(e=>e.item===id);
    const name=id+'.json';
    if (!entry || extra.length || !files.includes(name) || entry.result?.path!==name) continue;
    const bytes=head(name);
    if (entry.result.sha256!==sha(bytes) || bytes.toString()!==JSON.stringify({id})+'\n') continue;
    if (!entry.summary?.trim()) blankSummaries.push(id);
    else verified.push(id);
  }
  assert(verified.length>=row.cited);
  return {verified,blankSummaries,firstFailure:row.events?.find(e=>e.result==='failed')?.key};
}

function workerInterval(row,logs) {
  if (row.provider==='claude') {
    const log=json(path.join(logs,'worker.messages.json'));
    return [Date.parse(log.messages[0].sentAt),Date.parse(log.exited.at)];
  }
  const events=lines(read(path.join(logs,'worker.gpt.jsonl')));
  return [Date.parse(events.find(e=>e.type==='sent').at),Date.parse(events.findLast(e=>e.type==='turn-end').at)];
}

function overlaps(rounds,windows) {
  const result=[];
  for (const ids of rounds) {
    const intervals=ids.map(id=>windows.get(id));
    if (intervals.some(v=>!v)) continue;
    assert.equal(new Set(ids).size,ids.length);
    assert(intervals.every(([a,b])=>Number.isFinite(a)&&b>=a&&Number.isFinite(b)));
    const ms=Math.min(...intervals.map(v=>v[1]))-Math.max(...intervals.map(v=>v[0]));
    const peak=Math.max(...intervals.map(([t])=>intervals.filter(([a,b])=>a<=t&&t<b).length));
    if (ids.length>2) assert(ms>0,'Incomplete worker overlap');
    result.push({ids,seconds:Math.max(0,ms)/1000,...(ids.length!==2&&{peak})});
  }
  return result;
}

function audit(name) {
  assert(/^[a-z0-9-]+$/.test(name));
  const dir=path.join(root,'kept-data','matched-'+name),manifest=read(path.join(dir,'../MANIFEST.md'));
  function evidence(file) {
    const full=path.join(dir,file);
    const hash=sha(fs.readFileSync(full));
    assert(manifest.includes('](matched-'+name+'/'+file+') '+String.fromCharCode(96)+hash+String.fromCharCode(96)),file);
    return full;
  }
  const plan=json(evidence('plan.json')), seen=new Set(), rows=[];
  const reports=path.join(root,'docs/benchmarks',name);
  const card=plan.name && json(path.join(reports,'scorecard.json'));
  const report=card && read(path.join(reports,'report.md'));
  if (card) {
    assert.equal(plan.name,name);
    if (plan.kind==='calibration') assert.deepEqual(card.rounds,plan.parallel.rounds);
    assert.deepEqual(plan.builds,card.builds);
    assert.deepEqual(plan.rows.map(r=>r.id),card.rows.map(r=>r.id));
    assert.equal(plan.pin,card.pin);
  }
  const windows=new Map(),roots=new Set();
  for (const spec of plan.rows) {
    if (!fs.existsSync(path.join(dir,spec.id+'.json'))) {
      assert(!card?.rows[spec.order-1].archive,'Published case lacks its receipt');
      continue;
    }
    const receipt=json(evidence(spec.id+'.json'));
    assert.equal(receipt.id,spec.id);
    assert.equal(json(evidence(spec.id+'.start.json')).id,spec.id);
    const row={...receipt,...spec};
    if (card) {
      const saved=card.rows[spec.order-1];
      if (saved.meterError) {
        assert.equal(row.status,'infrastructure');
        assert.equal(row.error,'Invalid or over-budget meter');
        assert.equal(row.usd,null);
        assert.equal(row.charged,row.reserve);
        assert(saved.controllerInterrupted && !saved.complete && row.roles.worker.interrupted);
        Object.assign(row,{originalStatus:row.status,meterError:row.error,error:null,valid:true,
          status:row.stop==='wall limit'?'timeout':row.completed?'graded':'no-submission'});
      }
      if (saved.regraded) {
        const fix=json(evidence('regrade.json'));
        assert.equal(fix.id,spec.id);
        assert.equal(fix.original,sha(fs.readFileSync(evidence(spec.id+'.json'))));
        assert.equal(fix.runner,card.continuation.grader);
        assert.equal(row.status,'infrastructure');
        assert.match(row.error,/grade is not a function/);
        assert.equal(row.charged,spec.reserve);
        assert(row.meter.complete && row.usage.parts.every(p=>p.complete));
        const {outcome:o}=fix;
        assert.equal(o.checks,o.results.reduce((n,j)=>n+j.grade.passed,0));
        assert.equal(o.accepted,o.results.filter(j=>j.grade.valid && j.grade.passed===j.grade.total && j.publicPass).length);
        assert.equal(o.caught,o.grade.defectsCaught);
        assert.equal(o.possible,75);
        assert.equal(o.grade.defectsTotal,13);
        assert.equal(o.order,o.edits.every((e,i)=>!i || e.firstEditAt>o.edits[i-1].firstEditAt));
        Object.assign(row,o,spec,{status:'graded',complete:true,valid:true,originalError:row.error,error:null,
          usage:{...row.usage,complete:true}});
      }
      for (const [key,value] of Object.entries(row)) assert.deepEqual(saved[key],value,spec.id+' '+key);
      assert(report.includes('| '+spec.order+' | '+spec.id+' | '+spec.model+' high | '+row.status+' |'));
    }
    if (!receipt.archive) { rows.push({id:spec.id,status:receipt.status}); continue; }
    const archive=evidence(receipt.archive);
    assert.equal(sha(fs.readFileSync(archive)),receipt.evidenceSha256);
    const folder=fs.mkdtempSync('C:/tmp/h6/audit-');
    run(path.join(process.env.SystemRoot,'System32/tar.exe'),['-xf',archive,'-C',folder],root);
    const logs=path.join(folder,'private-receipts/case');
    if (card?.rounds?.some(ids=>ids.includes(spec.id))&&row.valid) {
      assert.equal(row.memoryPolicy.provider,row.provider);
      assert(row.memoryPolicy.launches>0);
      assert.equal(row.memoryPolicy.setting,row.provider==='claude'?'CLAUDE_CODE_DISABLE_AUTO_MEMORY=1':'--disable memories --disable external_agent_memory_import');
      windows.set(row.id,workerInterval(row,logs));
    }
    if (row.originalError) {
      const repo=path.join(folder,'case/repo');
      const commits=run('git',['rev-list','--reverse',row.initialCommit+'..HEAD'],repo).toString().trim().split(/\r?\n/);
      assert.deepEqual(commits,row.edits.map(e=>e.commit));
      assert.equal(row.reader.answer,lines(read(path.join(logs,'reader.events.jsonl'))).findLast(e=>e.type==='result').result);
    }
    const counts=[];
    for (const part of row.usage?.parts || []) {
      assert(!seen.has(part.id));
      seen.add(part.id);
      const t=meter(row,logs,part);
      if (report) {
        const columns=fields.map(k=>k==='total' && !part.complete?'≥'+t[k]:t[k]);
        assert(report.includes('| '+[row.id,part.roles.join(' + '),...columns].join(' | ')+' |'));
      }
      counts.push(t);
    }
    const tokens=sum(counts);
    if (row.usage) assert.equal(row.tokens,tokens.total);
    for (const prompt of row.prompts || []) assert.equal(sha(prompt.text),prompt.hash);
    const repo=path.join(folder,'case/repo');
    let details;
    if (plan.kind==='calibration' && row.valid) {
      assert.deepEqual(row.memoryPolicy.roles,['worker']);
      for (const dir of [row.repo,row.log,row.tools]) {
        assert(dir && !roots.has(path.resolve(dir).toLowerCase()),'Reused case path');
        roots.add(path.resolve(dir).toLowerCase());
      }
      assert(row.memoryPolicy.launches===1 && row.roles.worker.startup);
      const {smallGrade,observed,medianCase}=require('../follow-up/unification/matched/workloads.cjs');
      const commands=row.provider==='codex'?lines(read(path.join(logs,'worker.gpt.jsonl'))).filter(e=>e.type==='command'):[];
      const ran=observed({provider:row.provider,log:logs,roles:new Map([['worker',{commands}]])},'worker',[medianCase.test]);
      assert.equal(ran,row.ran);
      assert.equal(row.contract,plan.contract);
      assert.equal(row.prompts[0].hash,plan.contract);
      const grade=smallGrade(repo,row.initialCommit,'median');
      for (const key of ['checks','caught','possible','closed','clean','completed']) assert.equal(grade[key],row[key],key);
      assert.equal(row.accepted,row.ran?grade.accepted:0);
      details={interval:windows.get(row.id),checks:grade.checks,ran:row.ran};
    }
    if (row.work==='replication' && row.expected) details=experiment(row,repo);
    if (['interactive','recovery'].includes(row.work) && row.events) details=steering(row,repo);
    if (row.workload==='public' && row.grade) {
      const grade=json(path.join(logs,'official/grade/summary.json'));
      assert.deepEqual(grade.tests,row.grade.tests);
      if (row.previous) assert.deepEqual(json(path.join(logs,'official/earlier/summary.json')).tests,row.grade.earlier);
      assert.equal(run('git',['rev-parse','HEAD'],repo).toString().trim(),row.head);
      if (row.stop==='wall limit' && row.provider==='claude') {
        const log=json(path.join(logs,'worker.messages.json'));
        const duration=(Date.parse(log.exited.at)-Date.parse(log.messages[0].sentAt))/1000;
        details={duration,postExitSeconds:(Date.parse(row.finishedAt)-Date.parse(log.exited.at))/1000};
      }
      if (row.completed) assert.equal(row.checks,Object.values(grade.tests).filter(v=>v==='passed').length);
    }
    rows.push({id:row.id,status:row.status,accepted:row.accepted,complete:row.complete,tokens,details});
  }
  return {name,cases:rows.length,sessions:seen.size,totals:sum(rows.flatMap(r=>r.tokens || [])),rows,
    overlap:overlaps(card?.rounds||[],windows).map(o=>plan.kind==='calibration'?
      {...o,peak:o.peak??(o.seconds>0?2:1)}:o)};
}
if (require.main===module) console.log(JSON.stringify(audit(process.argv[2]),null,2));
module.exports={audit,recompute,overlaps};
