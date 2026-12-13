'use strict';
// Internal assertions only. Do not publish case data from an active run.
const {root,catalog,bytes,json,sha}=require('../catalog.cjs');
const {assemble}=require('../snapshot.cjs');
const {detail}=require('../explain.cjs');
const assert=require('node:assert/strict');
const pairs=[];
for(const c of catalog().campaigns.sort((a,b)=>a.name.localeCompare(b.name))){
  const raw=bytes(root,c.source),card=json(raw);
  const v=assemble(root,c,json(bytes(root,c.dir+'/plan.json')),card,sha(raw));
  for(const p of v.pairs){
    const saved=card.comparisons?.find(g=>g.reference===p.reference&&g.pairs.some(x=>x.id===p.pair));
    assert.equal(p.decision,saved?.decision);
    if(p.pair==='replication-1-1-codex-queue'){
      const [a,b]=[p.a,p.b].map(id=>v.rows.find(r=>r.id===id));
      pairs.push([c.name,a.accepted,b.accepted,b.controls.reader]);
    }
  }
  if(c.name!=='coordination112b')continue;
  assert.deepEqual([v.rows.length,v.pairs.length],[76,38]);
  const [a,b]=v.rows.slice(4,6);
  const pair=v.pairs.find(p=>p.a===a.id);
  assert.deepEqual([pair.decision,pair.difference.tokens],['hold',null]);
  for(const r of [a,b])assert.deepEqual([r.checks,r.possible,r.defects,r.accepted,r.requested,r.auditClarity,r.verified,r.citations,r.tested,r.reran,r.compliant],
    [75,75,13,3,3,3,true,false,false,false,false]);
  assert.deepEqual([a.caught,b.caught,a.falseFailures,b.falseFailures,a.readerClarity,b.readerClarity],[12,13,1,0,undefined,5]);
  const d=detail(root,c,a,card.rows[4],v.snapshot,card);
  assert.equal(d.original.status,'infrastructure');
  assert.equal(d.amended.original,d.original.digest);
  assert.equal(d.amended.verification,'digest checked');
  assert.equal(sha(raw),v.snapshot);
}
assert.deepEqual(pairs,[['coordination112a',3,3,'passed'],['coordination112b',0,0,'unexercised'],['replication111a',0,0,'passed'],['replication112a',0,3,'passed']]);
console.log('Retained formats and both worked examples verified');
