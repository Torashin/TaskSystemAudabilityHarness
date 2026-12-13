'use strict';
const assert = require('node:assert/strict');
const { git } = require('../drivers/materials.cjs');
const { config } = require('./runtime.cjs');
const { budget } = require('./deadline.cjs');

const counts = { dag_execution:[33,41,51], etl_pipeline:[41,73,117,134,164], database_migration:[39,62,87,117,137],
  file_backup:[32,50,68,89], layered_config_synthesizer:[25,53,77,98] };
const problems = Object.fromEntries(Object.entries(counts).map(([name,parts])=>[name,parts.length]));
const limits = { median: 300, ordinary75: 540, maintenance: 540, handoff: 300, interactive: 960, recovery: 960, research: 960 };
const controls = ['research', 'handoff', 'interactive', 'recovery', 'replication'];
const prices = {
  median: [220000, .0065, .015], ordinary75: [1000000, .024, .07], maintenance: [1000000, .024, .07],
  public: [1000000, .04, .458], handoff: [450000, .0093, .019], research: [3000000, .044, .075]
};
function resolve(ref) {
  const commit = git('rev-parse', '--verify', '--end-of-options', ref + '^{commit}');
  return { ref, commit, tree: git('rev-parse', commit + ':harness') };
}

function schedule(kind, { fixture = 'median', control, reverse = false, stock=false, first=false } = {}) {
  const quick = kind === 'quick';
  const pilot=kind==='calibration';
  assert(quick || pilot || kind === 'full', 'Choose quick or full');
  assert(['median', 'ordinary75', 'maintenance', ...Object.keys(problems)].includes(fixture));
  assert(!control || controls.includes(control));
  assert(quick || (!control && !reverse && fixture === 'median'), 'FULL has a fixed schedule');
  assert(!stock || (quick && fixture==='median' && !control && !reverse),'Stock is a fixed QUICK pilot');
  if (first) {
    assert(quick && !stock && !control && !reverse && fixture==='median','First pair uses the FULL order');
    return schedule('full').slice(0,2);
  }
  const rows = [], arms = stock ? ['stock','candidate','deployed'] : quick ? ['base', 'candidate'] : ['dev', 'candidate'];
  function add(work, checkpoint, provider, mode, offset, repeat=1) {
    const workload = Object.hasOwn(problems, work) ? 'public' : work;
    const pair = [work, checkpoint, repeat, provider, mode].join('-');
    const [tokens, luna, haiku] = prices[workload] || prices.research;
    const allocation = ['interactive', 'recovery','replication'].includes(workload) ? 'research' : workload;
    const reserve = provider === 'codex' ? (allocation === 'research' ? .25 : .12) :
      ({ research: 3.5, ordinary75: .70, public: .55 })[allocation] || .30;
    for (let n = 0; n < arms.length; n++) {
      const arm = arms[(n + offset) % arms.length];
      const previous = checkpoint > 1 ? [work, checkpoint - 1, repeat, provider, mode, arm].join('-') : null;
      rows.push({ id: pair + '-' + arm, pair, arm, work, workload, checkpoint, repeat, provider, mode, previous,
        model: config.models[provider], effort: config.effort, seconds: limits[allocation] || 720, allocation, reserve,
        overheadSeconds: 45 + (workload === 'public' ? 120 : work === 'ordinary75' ? 60 : 0),
        expectedChecks:counts[work]?.[checkpoint-1] ?? ({median:7,ordinary75:75,maintenance:12})[work] ?? 0,
        estimatedTokens: tokens, estimatedUSD: provider === 'codex' ? luna : haiku });
    }
  }
  if (pilot) {
    for (const repeat of [1,2,3]) {
      add('median',1,'codex','ordinary',repeat===2?1:0,repeat);
      add('median',1,'claude','ordinary',repeat===2?0:1,repeat);
      const start=rows.length-4;
      [rows[start+1],rows[start+2]]=[rows[start+2],rows[start+1]];
      for (const [i,row] of rows.slice(start).entries())
        row.round=[0,4,6][repeat-1]+1+Math.floor(i/2**(repeat-1));
    }
  } else if (quick) {
    for (const [provider, mode, offset] of [['codex','ordinary',0], ['claude','queue',1], ['codex','queue',1], ['claude','ordinary',0]]) {
      add(fixture, 1, provider, mode, stock ? rows.length/3 : offset);
    }
    if (control) for (const [i, provider] of ['codex','claude'].entries()) add(control, 1, provider, 'queue', i);
    if (stock) for (const row of rows) Object.assign(row,{pilot:true,seconds:200,reserve:row.provider==='codex'?.08:.20});
    if (reverse) rows.reverse();
  } else {
    const works = ['replication','ordinary75','interactive','dag_execution','recovery','etl_pipeline',
      'research','database_migration','file_backup'];
    const second=works.map(work=>work==='ordinary75' ? 'maintenance' : work);
    const visits=new Map();
    for (const [index,work] of [...works,...second,'replication'].entries()) {
      const visit=(visits.get(work) || 0)+1;
      visits.set(work,visit);
      const queue=controls.includes(work);
      const providers=index%2 ? ['claude','codex'] : ['codex','claude'];
      for (const [i,provider] of providers.entries()) {
        add(work,queue ? 1 : visit,provider,queue?'queue':'ordinary',i+Math.floor(index/2),queue ? visit : 1);
      }
    }
  }
  assert(estimate(rows).plannedSeconds <= budget[kind].targetSeconds,
    'Schedule exceeds the time budget. Use QUICK median with --target or the FULL sample.');
  return rows.map((row, i) => ({ ...row, order: i + 1 }));
}

function roundSeconds(rows) {
  return Object.values(Object.groupBy(rows,r=>r.round)).reduce((n,group)=>
    n+Math.max(...group.map(r=>r.seconds))+group.reduce((s,r)=>s+r.overheadSeconds,0),0);
}
function estimate(rows) {
  const sum = key => +rows.reduce((n, r) => n + r[key], 0).toFixed(4);
  const kind = rows[0]?.round ? 'calibration' : rows.length===2 || rows.some(r=>r.arm==='base' || r.arm==='stock') ? 'quick' : 'full';
  const { setupSeconds, targetSeconds, hardSeconds } = budget[kind];
  const seconds = kind==='calibration'?roundSeconds(rows)-sum('overheadSeconds'):sum('seconds'), overheadSeconds = setupSeconds + sum('overheadSeconds');
  return { cases: rows.length, seconds, overheadSeconds, plannedSeconds:seconds+overheadSeconds, targetSeconds, hardSeconds,
    tokens: sum('estimatedTokens'), usd: sum('estimatedUSD'), reservedUSD: sum('reserve'),
    reservedLunaUSD: +rows.filter(r=>r.provider==='codex').reduce((n,r)=>n+r.reserve,0).toFixed(4) };
}
module.exports = { roundSeconds, schedule, resolve, estimate, problems, controls };
