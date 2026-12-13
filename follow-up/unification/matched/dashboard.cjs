'use strict';
const path=require('node:path');
const fs=require('node:fs');
const assert=require('node:assert/strict');
const {atomic}=require('./checkpoints.cjs');

function closure(storage) {
  if (storage.file&&fs.existsSync(storage.file('closed.json'))) return storage.read('closed.json');
}

function progress(result,closed) {
  const select=status=>result.rows.filter(r=>r.status===status).map(r=>r.id);
  const outstanding=select('unattempted'),running=select('running'),interrupted=select('interrupted');
  const finished=result.rows.filter(r=>!['unattempted','running','interrupted'].includes(r.status));
  const last=finished.slice().sort((a,b)=>(a.finishedAt||'').localeCompare(b.finishedAt||'')).at(-1);
  if (closed) {
    assert.equal(closed.after,finished.length);
    assert.equal(closed.last,last.id);
    assert.equal(closed.finishedAt,last.finishedAt);
  }
  const end=closed?.stoppedAt ?? (last?.finishedAt && (closed||finished.length===result.rows.length) ? Date.parse(last.finishedAt) : Date.now());
  const elapsed=Math.max(0,Math.round((end-result.clock.startedAt)/1000));
  const pending=result.rows.filter(r=>!finished.includes(r));
  const times=new Map(pending.map(r=>[r.id,r.seconds+r.overheadSeconds]));
  const shared=result.rounds||[];
  const order=shared.flat();
  if (order.length) outstanding.sort((a,b)=>order.indexOf(a)-order.indexOf(b));
  const remaining=result.kind==='calibration'?require('./matrix.cjs').roundSeconds(pending):shared.reduce((n,ids)=>n+Math.max(...ids.map(id=>times.get(id)||0)),0)+
    pending.filter(r=>!order.includes(r.id)).reduce((n,r)=>n+times.get(r.id),0);
  return {completed:finished.length,total:result.rows.length,running,interrupted,outstanding,
    lastVerified:last?.id || null,elapsed,remaining:closed?0:remaining,stopReason:closed?.reason||result.stopReason};
}

function dashboard(storage,result) {
  const {name,reports,dir}=storage;
  const closed=closure(storage);
  const p=progress(result,closed);
  const evidence=path.relative(reports,dir).replaceAll('\\','/');
  const duration=s=>Math.floor(s/3600)+'h '+Math.floor(s/60)%60+'m '+s%60+'s';
  const list=values=>values.join(', ') || 'none';
  const command='node follow-up/unification/matched/compare.cjs ';
  const assessment=result.kind==='calibration'?name:'benchmark-dashboard';
  const state=[
    name+' | '+(closed?'stopped · partial':result.execution)+' | '+p.completed+'/'+p.total+' receipts verified | '+p.outstanding.length+' unattempted',
    'Running '+list(p.running)+'. Interrupted without a receipt '+list(p.interrupted)+'.',
    'Last verified case '+(p.lastVerified || 'none')+'.',
    ...(result.kind==='calibration'?result.rounds.map((ids,i)=>{
      const rows=result.rows.filter(r=>ids.includes(r.id));
      const codex=rows.filter(r=>r.provider==='codex').length;
      const review=result.reviews?.find(r=>r.round===i+1);
      return 'Round '+(i+1)+' intended '+ids.length+' ('+codex+' Codex, '+(ids.length-codex)+' Claude), observed '+
        (review?review.peak+' active for '+review.seconds+' s':'unverified')+'. '+rows.map(r=>r.id+' '+r.status).join(', ');
    }):result.rounds?['Parallel from case '+(result.rows.length-result.rounds.flat().length+1)+'. One case per model. Allow the slower case in each round. Compare elapsed times within the same launch conditions. See scorecard.json rounds for launch order.']:[]),
    'Controller cutoffs with receipts · '+list(result.rows.filter(r=>r.controllerInterrupted).map(r=>r.id))+
      '. Full allowances reserved. Interrupted usage is a lower bound.',
    ...result.rows.filter(r=>r.regraded).map(r=>'Offline [grade]('+evidence+'/regrade.json) for '+r.id+'. Original grader error retained. Edit order from successful writes and commits.'),
    'Elapsed '+duration(p.elapsed)+(closed?'. No more launches. [Assessment](../../'+assessment+'.md).':'. Estimated time left at scheduled limits '+duration(p.remaining)+'.'),
    'Hard stop '+new Date(result.clock.deadline).toISOString()+'.',
    ...(p.stopReason && !p.running.length ? [p.stopReason] : []),
    '[Schedule]('+evidence+'/plan.json) | [Evidence]('+evidence+'/) | [Hashes]('+evidence+'/../MANIFEST.md) | [Scorecard](scorecard.json) | [Report](report.md)'
  ];
  const recovery=['# Recovery for '+name,...state,
    'From the candidate-review root, verify the current state with','    '+command+'status --name '+name,
    ...(closed?[(result.kind==='calibration'?'This campaign is closed.':'The owner closed this campaign.')+' Do not resume. The saved cases remain available for offline verification.']:
      ['Resume only this campaign with','    '+command+'resume --name '+name,
       'Resume verifies the frozen inputs and skips sealed cases. A missing outcome or archive stops the run. Keep every attempt. A retry requires separate authorisation and a new name.']),
    '## Unattempted in order',list(p.outstanding)];
  const card=['# '+result.kind.toUpperCase()+' benchmark | '+name,'',...state.flatMap(line=>[line,'']),
    '## Candidate versus deployed','',
    'Read each model and task separately. A dash means the comparison is unavailable. Lower usage on unequal work earns no credit.','',
    '| Model | Work | Checks | Accepted | Cited | Controls passed | Token change | Decision |',
    '|---|---|---:|---:|---:|---:|---:|---|'];
  const pair=(a,b,k)=>[a,b].map(r=>r[k]??'-').join(' / ');
  const tasks={replication:'Two sites',interactive:'Steering',recovery:'Recovery',research:'Timed research',
    ordinary75:'Three repairs',maintenance:'Maintenance',dag_execution:'DAG',etl_pipeline:'ETL',
    database_migration:'Migration',file_backup:'Backup'};
  const measured=result.rows.filter(r=>r.archive || r.finishedAt);
  const numbers=['input','cacheRead','cacheCreation','output','total'];
  for (const c of result.comparisons) {
    const row=measured.find(r=>r.pair===c.pairs[0].id);
    if (!row) continue;
    const {a,b}=c;
    const diff=c.difference.tokens;
    const label=c.issues.join(', ') || (c.improved?'improved':c.decision);
    const fixture=c.fixture.replace(row.work,tasks[row.work] || row.work);
    card.push('| '+[row.model,fixture,row.expectedChecks?pair(a,b,'checks'):'-',pair(a,b,'accepted'),
      row.mode==='queue'?pair(a,b,'cited'):'-',row.mode==='queue'?pair(a,b,'controlsPassed'):'-',
      diff==null?'-':(diff>0?'+':'')+diff,c.issues.length?'hold on '+label:label].join(' | ')+' |');
  }
  card.push('','Pairs show candidate / deployed. Token change is candidate minus deployed.','',
    '## Usage by model and build','','Includes failed work. Incomplete meters give lower bounds. Subscription quota share is unknown.','',
    '| Model | Build | Cases | Uncached | Cache read | Cache written | Output | Total | Case seconds | Meter |',
    '|---|---|---:|---:|---:|---:|---:|---:|---:|---|');
  for (const rows of Object.values(Object.groupBy(measured,r=>r.model+' '+r.arm))) {
    const parts=rows.flatMap(r=>r.usage?.parts || []);
    const totals=numbers.map(k=>parts.reduce((n,v)=>n+v.tokens[k],0));
    card.push('| '+[rows[0].model,rows[0].arm,rows.length,...totals,Math.round(rows.reduce((n,r)=>n+(r.elapsed || 0),0)),
      rows.every(r=>r.complete)?'complete':'partial'].join(' | ')+' |');
  }
  card.push('','## Case evidence','','| Case | Status | Accepted | Reader | Control failures or gaps | Evidence |','|---|---|---:|---|---|---|');
  for (const r of measured) {
    const gaps=Object.entries(r.controls || {}).filter(([,v])=>v!=='passed').map(([k,v])=>k+' '+v);
    if (r.controllerInterrupted) gaps.push(r.usd===null?'interrupted, cost unknown':'interrupted, partial usage');
    card.push('| ['+r.id+']('+evidence+'/'+r.id+'.json) | '+[r.status,r.accepted==null?'-':r.accepted+'/'+r.requested,
      r.controls?.reader ?? r.reader?.verified ?? '-',list(gaps),r.archive?'[raw]('+evidence+'/'+r.archive+')':'-'].join(' | ')+' |');
  }
  card.push('','[Recovery and outstanding cases](recovery.md)','');
  atomic(path.join(reports,'dashboard.md'),card.join('\n'));
  atomic(path.join(reports,'recovery.md'),recovery.join('\n\n')+'\n');
}
module.exports={dashboard,progress,closure};
