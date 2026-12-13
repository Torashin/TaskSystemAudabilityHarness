'use strict';
const fs=require('node:fs');
const path=require('node:path');
const assert=require('node:assert/strict');
const { execFileSync }=require('node:child_process');
const { createHash }=require('node:crypto');
const root=path.resolve(__dirname,'..');
const read=file=>fs.readFileSync(file,'utf8');
const hash=file=>createHash('sha256').update(fs.readFileSync(file)).digest('hex');
const run=(exe,args)=>execFileSync(exe,args,{cwd:root,windowsHide:true,encoding:'utf8'});
const sum=values=>values.reduce((n,value)=>n+value,0);

function unpack(kind) {
  const relative='benchmark-107/'+kind+'.zip';
  const archive=path.join(root,'kept-data',relative);
  const manifest=read(path.join(root,'kept-data/MANIFEST.md'));
  assert(manifest.split('\n').some(line=>line.includes(']('+relative+')') && line.includes(hash(archive))));
  const dir=fs.mkdtempSync('C:/tmp/h6/check-');
  run(path.join(process.env.SystemRoot,'System32/tar.exe'),['-xf',archive,'-C',dir]);
  return dir;
}

function verify(dir,dry) {
  const file=n=>path.join(dir,n);
  const json=n=>JSON.parse(read(file(n)));
  const plan=json('plan.json'),card=json('scorecard.json'),md=read(file('report.md'));
  const full=plan.kind==='full', current=!!plan.builds.dev && !plan.builds.main;
  const count=current ? (full?76:2) : (full?96:8);
  const ids=card.rows.map(r=>r.id);
  assert.equal(new Set(ids).size,count);
  assert.equal(plan.execution,'simulation');
  assert.equal(card.recommendation,'diagnostic only');
  assert.equal(card.decision,full?'sample passed':'advance to full review');
  assert(md.includes(card.recommendation+' · '+card.decision));
  if (dry) for (const key of ['builds','rows','versions','estimate']) assert.deepEqual(dry[key],plan[key]);
  assert.deepEqual(ids,plan.rows.map(r=>r.id));
  for (const k of ['builds','pin','versions','estimate']) assert.deepEqual(card[k],plan[k]);
  assert.equal(card.overhead.length,current ? 0 : full?36:4);
  assert.equal(card.comparisons.length,current ? (full?38:1) : full?64:4);
  assert.equal(card.rows.filter(r=>r.mode==='queue').length,current ? (full?36:2) : full?60:4);
  assert.equal(card.spend,0);
  const manifest=read(file('MANIFEST.md'));
  const evidence=name=>{
    const ref='matched-simulation/'+name;
    assert(manifest.includes(']('+ref+') '+String.fromCharCode(96)+hash(file(ref))),'Bad hash '+name);
    return json(ref);
  };
  assert.deepEqual(evidence('plan.json'),plan);
  const lines=md.split('\n').filter(line=>/^\| \d+ \| /.test(line));
  assert.equal(lines.length,count);
  for (const [i,row] of card.rows.entries()) {
    const {id,model,effort,requested,provider,mode}=row;
    const receipt=evidence(id+'.json');
    assert.equal(evidence(id+'.start.json').id,id);
    for (const source of [plan.rows[i],receipt]) {
      for (const [key,value] of Object.entries(source)) assert.deepEqual(row[key],value,id+' '+key);
    }
    const raw=evidence(id+'.raw.json');
    assert.equal(hash(file('matched-simulation/'+id+'.raw.json')),row.evidenceSha256);
    assert.deepEqual(raw,row.roles);
    const tokens=Object.values(raw).map(({raw:t})=>t.inputTokens+t.outputTokens+
      (provider==='claude'?t.cacheCreationInputTokens+t.cacheReadInputTokens:0));
    assert.equal(row.worker,tokens[0]);
    assert.equal(row.tokens,sum(tokens));
    if (current) for (const part of row.usage.parts) {
      const t=part.tokens;
      assert(md.includes('| '+[id,part.roles.join(' + '),t.input,t.cacheRead,t.cacheCreation,t.output,t.total].join(' | ')+' |'));
    }
    assert.equal(row.checks,row.expectedChecks);
    assert.equal(row.accepted,requested);
    assert.equal(row.controlsPassed,Object.keys(row.controls).length);
    if (mode==='queue') {
      const marks=Object.keys(row.controls).map(k=>k+' passed').join(', ');
      assert(marks && md.includes('- '+id+' · '+marks));
    } else assert(md.includes('| '+id+' | unknown | unknown | unknown | unknown |'));
    const ratio=requested+'/'+requested;
    const values=[i+1,id,model+' '+effort,'graded',row.possible?row.checks+'/'+row.possible:'—',
      ratio,ratio,ratio,mode==='queue'?ratio:'—',sum(tokens),sum(tokens)/100,0];
    assert.equal(lines[i],'| '+values.join(' | ')+' |');
  }
  const byId=new Map(card.rows.map(r=>[r.id,r]));
  for (const o of card.overhead) {
    const ordinary=byId.get(o.id.replace('-queue-','-ordinary-')), queued=byId.get(o.id);
    assert.equal(o.difference.tokens,queued.tokens-ordinary.tokens);
    assert.equal(o.difference.elapsed,queued.elapsed-ordinary.elapsed);
    const roles=Object.keys(queued.roles).length;
    assert(md.includes('| '+o.id+' | 0 | '+(100*roles)+' | '+roles+' |'));
  }
  for (const c of card.comparisons) {
    const pair=c.pairs[0].id;
    const candidate=byId.get(pair+'-candidate'), baseline=byId.get(pair+'-'+c.reference);
    assert.equal(c.difference.tokens,candidate.tokens-baseline.tokens);
    assert.equal(c.decision,'eligible');
  }
  assert(card.changes.every(c=>c.difference.tokens===0 && c.difference.elapsed===0));
  return {kind:plan.kind,pin:plan.pin,count,roles:sum(card.rows.map(r=>Object.keys(r.roles).length)),
    tokens:sum(card.rows.map(r=>r.tokens)),controls:sum(card.rows.map(r=>r.controlsPassed))};
}

if (require.main===module) {
  for (const kind of ['quick','full']) console.log('Historical',verify(unpack(kind)));
  for (const args of [['quick'],['quick','--first'],['full']]) {
    const command=['follow-up/unification/matched/compare.cjs',...args];
    const dry=JSON.parse(run(process.execPath,[...command,'--dry']));
    const [start,end]=run(process.execPath,[...command,'--simulate']).trim().split(/\r?\n/).map(JSON.parse);
    assert.equal(end.measured,dry.rows.length);
    console.log('Current',start.output,verify(start.output,dry));
  }
}
module.exports={unpack,verify};
