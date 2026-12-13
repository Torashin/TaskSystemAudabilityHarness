'use strict';
const assert=require('node:assert/strict');
const {resolve}=require('./matrix.cjs');

function products() {
  const dev=resolve('c423e6bfdc340fa17f584050b0f4f4b2425f33fe');
  const candidate=resolve('1ab06c4bf21b0ac4967396b2f07ffcee4b3aff66');
  assert.equal(dev.tree,'b274ab2d6148f3c4a2dc8ddd69624e7bd5b544b8');
  assert.equal(candidate.tree,'482b6f3748a499780488025ef537c9271d695c80');
  return {dev,candidate};
}

function protocol(rows,v) {
  const {repairPrompt,medianCase}=require('./workloads.cjs');
  const {sha}=require('../drivers/one-turn.cjs');
  return {fixture:sha(JSON.stringify(medianCase.fixture)),contract:sha(repairPrompt(medianCase,'median')),
    parallel:{rounds:Object.values(Object.groupBy(rows,r=>r.round)).map(group=>group.map(r=>r.id))},
    prediction:v.prediction,failure:v.failure,usd:+v.usd,lunaUSD:+v['luna-usd'],
    admission:'Reserve remaining stage. Audit each round before advancing. Require 20% CPU and 2 GiB each free RAM and disk after demand.',
    stops:'Missing telemetry, isolation, authentication, meter, archive or overlap. Stop on throttling, overage, worker failure or clock limit.'};
}

async function startup(builds) {
  const {scratch}=require('./preflight.cjs');
  const {isolated}=require('./parallel.cjs');
  const fs=require('node:fs'),path=require('node:path');
  const cases=require('./matrix.cjs').schedule('calibration').slice(-4);
  const active=cases.map(row=>{
    const base=scratch(),tools=path.join(scratch(),'tools');

    return isolated({row,plan:{builds},base,tools,probe:true});
  });
  const settled=await Promise.allSettled(active);
  for (const r of settled) if (r.status==='rejected') throw r.reason;
  const results=settled.map(r=>r.value);
  assert.equal(new Set(results.flatMap(r=>[r.base,r.tools])).size,8);
  return results.map(({base,tools,policy,result},i)=>{
    assert(policy.verified.length && policy.launches);
    assert.deepEqual(cases.filter(r=>fs.existsSync(path.join(result.home,r.id))),[cases[i]]);
    assert(path.resolve(result.home).startsWith(path.resolve(base)+path.sep));
    assert(!fs.existsSync(path.join(base,'native/profile/auth.json')));
    return {id:cases[i].id,base,tools,policy,result};
  });
}

function reviews(storage) {
  return require('node:fs').readdirSync(storage.dir).filter(n=>/^review-\d+\.json$/.test(n)).map(storage.read);
}

function verifyRound(plan,batch,storage) {
  const round=batch[0].round,ids=batch.map(r=>r.id);
  const hashes=ids.map(id=>[id,require('../drivers/materials.cjs').digest(storage.file(id+'.json'))]);
  const saved=reviews(storage).find(r=>r.round===round);
  if (saved) return assert.deepEqual(saved.hashes,hashes);
  const evidence=require('../../../tools/audit-matched.cjs').audit(plan.name);
  const active=evidence.overlap.find(r=>r.ids[0]===ids[0]);
  assert(active?.seconds>0 && active.peak===ids.length,'Unverified active overlap');
  assert.equal(evidence.cases,evidence.sessions);
  assert(evidence.rows.every(r=>r.complete && r.details));
  assert(require('node:fs').existsSync(storage.file('load-'+round+'.json')),'Incomplete telemetry');
  const receipts=ids.map(id=>storage.read(id+'.json'));
  const started=Math.min(...ids.map(id=>Date.parse(storage.read(id+'.start.json').time)));
  const sealed=Math.max(...receipts.map(r=>Date.parse(r.sealedAt)));
  assert(sealed>started && sealed<=plan.clock.deadline);
  storage.save('review-'+round+'.json',{round,hashes,...active,started,sealed,totals:evidence.totals,at:Date.now()});
}

module.exports={products,protocol,startup,reviews,verifyRound};
