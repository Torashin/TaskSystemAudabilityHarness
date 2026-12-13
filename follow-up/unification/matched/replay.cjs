'use strict';
const path = require('node:path');
const fs = require('node:fs');
const assert = require('node:assert/strict');
const { execFileSync } = require('node:child_process');
const { checkout, json, tar, digest } = require('../drivers/materials.cjs');
const { git } = require('../drivers/one-turn.cjs');
const { nativeTokens, reconcile, displayed, sum, trajectory } = require('./evidence.cjs');
const { smallGrade, verifiedHandoff } = require('./workloads.cjs');
const kept = path.join(checkout,'kept-data');
const manifest = fs.readFileSync(path.join(kept,'MANIFEST.md'),'utf8');
const archive = '2026-12-07-release-qualification.zip';
function verified(name) {
  const file = path.join(kept,name);
  const hash = digest(file);
  assert(manifest.split(/\r?\n/).some(line => line.includes('](' + name + ')') && line.includes(hash)), name);
  return file;
}
const read = suffix => json(verified('2026-12-' + suffix + '.json'));
const extract = member => execFileSync(tar,['-xOf',path.join(kept,archive),member],{ windowsHide:true,encoding:'utf8',maxBuffer:24e6 });
const saved = name => JSON.parse(extract(name + '.json'));
function claude(row, coding) {
  const raw = saved('v2/claude/' + row.run);
  assert.equal(raw.model,'claude-haiku-5-5');
  const source = row.run === 'deployed-2-first' ?
    JSON.parse(extract('claude-transcripts/deployed-2-first.jsonl').trim().split(/\r?\n/).at(-1)) : raw;
  const usage = nativeTokens('claude',source.modelUsage[raw.model]);
  const repo = path.join(raw.base,'repo');
  assert.equal(raw.effort,'high');
  const actions = (raw.commands || []).map(c=>({type:'command',command:c.command}));
  const guideRequests = require('./queue-use.cjs').trace(actions).length;
  const result = { id:row.run, arm:row.setup, oldTokens:row.rawTokens, tokens:usage.total, usage, grade:raw.grade, guideRequests };
  if (!fs.existsSync(repo)) return { ...result, verified:null };
  const head = git(repo,'rev-list','--max-parents=0','HEAD');
  if (coding) {
    const review = smallGrade(repo,head,'median');
    assert.equal(review.checks,row.hiddenPassed);
    assert.equal(review.grade.ownTestsPass,row.ownTestsPass);
    return { ...result, review, verified:!!review.accepted };
  }
  return { ...result, verified:verifiedHandoff(repo,raw.grade) };
}
function replay() {
  verified(archive);
  const fifth=read('05-fyld-luna-results');
  const previous = Object.fromEntries(['candidate','deployed'].map(arm=>{
    const rounds=[fifth.modelTrials,fifth.reverseTrials], ordinary=fifth.modelTrials.ordinary[arm];
    const research=rounds.map(r=>r.research[arm]);
    return [arm,{ ordinary:ordinary.outcome, ordinaryTokens:reconcile(ordinary.tokens).total,
      dag:rounds.map(r=>r.dag[arm].grade.passed_tests),
      singleRelease:research.map(r=>r.checkpoints.repeatOnly.status),
      reproduced:sum(research.map(r=>r.evidence.reproducedFromFinalSource)),cited:sum(research.map(r=>r.evidence.allThree)) }];
  }));
  const handoffs = read('07-release-claude').claude.rows.filter(r=>r.scheduled).map(r=>claude(r,false));
  const median = read('07-release-claude-coding').claudeCoding.rows.map(r=>claude(r,true));
  const queue = read('06-release-queue').rows.filter(r=>['candidate-v2','deployed'].includes(r.setup)).map(r => {
    const arm = r.setup === 'deployed' ? 'deployed' : 'candidate';
    const raw = saved((arm === 'deployed' ? 'unfixed/' : 'v2/') + r.run);
    assert.equal(reconcile(raw.tokens).total,r.tokens.total);
    const controls = { ...r.checkpoints };
    if (!displayed(raw.data.planAtRelease,['baseline','smoothing','filtering'])) controls.plan = 'failed';
    return { id:r.run, arm, controls, old: r.checkpoints, reproduced:r.reproduced, cited:r.allThree, tokens:r.tokens.total,
      lowerBound:!r.meterComplete, reply:raw.data.planAtRelease.reply };
  });
  const dag = read('07-release-coding-follow-up').publicCoding.rows.map(r => {
    const grade = saved('v2/grade-' + r.run);
    const names = Object.keys(grade.tests).filter(n=>grade.tests[n]==='passed');
    assert.deepEqual(names.sort(),r.namedPassed.sort());
    assert.equal(names.length,r.passed);
    return { id:r.run, arm:r.setup === 'candidate-v2' ? 'candidate' : r.setup, tokens:r.rawTokens,
      lowerBound:!r.meterComplete, ...trajectory(grade), names };
  });
  const earlier = verified('2026-12-06-candidate-retest.zip');
  const ordinary = read('07-release-ordinary').ordinaryCoding.rows.filter(r=>r.setup !== 'candidate-1cd52de').map(r=>{
    const member = name => r.setup === 'deployed' ?
      JSON.parse(execFileSync(tar,['-xOf',earlier,'coding/'+name+'.json'],{windowsHide:true})) : saved('ordinary-v2/'+name);
    const raw = member(r.run), review = member('grade-'+r.run);
    assert.equal(reconcile(raw.tokens).total,r.allRoleTokens);
    assert.equal(sum(raw.jobs.map(j=>j.passed)),r.checks);
    assert.equal(review.defects.killed,r.defectsKilled);
    return { id:r.run, arm:r.setup === 'deployed' ? 'deployed' : 'candidate', tokens:r.allRoleTokens, worker:r.workerTokens,
      checks:r.checks, caught:r.defectsKilled, reader:review.reader, order:raw.data?.order ?? null };
  });
  const dir = 'unified-0c9b07ef38d8-receipts';
  const starts = fs.readdirSync(path.join(kept,dir)).filter(n=>n.endsWith('.receipt.json')).map(name=>{
    const r = json(verified(dir+'/'+name));
    return { id:r.id, startup:r.startupValid, stop:r.stop, checks:r.result?.grade?.hiddenPassed, tokens:r.meter.tokens.total, lowerBound:r.lowerBound };
  });
  const totals = {};
  for (const arm of ['candidate','deployed']) {
    const own = rows => rows.filter(r=>r.arm===arm);
    const total = (rows,key='tokens') => sum(own(rows).map(r=>r[key]));
    const marks = own(queue).flatMap(r=>Object.values(r.controls));
    totals[arm] = { handoff:own(handoffs).filter(r=>r.verified).length, handoffTokens:total(handoffs),
      median:own(median).filter(r=>r.verified).length, medianTokens:total(median), ordinary:total(ordinary,'checks'),
      ordinaryTokens:total(ordinary), worker:total(ordinary,'worker'), dag:total(dag,'checks'), dagTokens:total(dag),
      controls:['passed','failed','unexercised'].map(s=>marks.filter(m=>m===s).length),
      reproduced:total(queue,'reproduced'), cited:total(queue,'cited'), queueTokens:total(queue) };
  }
  return { previous, totals, handoffs, median, queue, dag, ordinary, starts, unattempted:60-starts.length };
}
if (require.main === module) console.log(JSON.stringify(replay(),null,2));
module.exports = { replay };
