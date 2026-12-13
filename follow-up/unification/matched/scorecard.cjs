'use strict';
const assert = require('node:assert/strict');
const { sum, usage } = require('./evidence.cjs');
const { controls, schedule } = require('./matrix.cjs');
const { fits } = require('./deadline.cjs');
const { scripts, researchKeys } = require('./controls.cjs');

const higher = ['checks','strict','accepted','completed','reproduced','cited','caught','controlsPassed','core','recoveries'];
const lower = ['falseFailures','regressions','tokens'];
const metrics = [...higher, ...lower, 'elapsed','worker','requested','possible'];
const group = r => r.workload==='public' ? r.work+' '+r.checkpoint : r.repeat>1 ? r.work+' '+r.repeat : r.work;
const total = rows => Object.fromEntries(metrics.map(k => [k, rows.every(r=>Number.isFinite(r[k])) ? sum(rows.map(r => r[k])) : null]));
const delta = (a,b) => Object.fromEntries(metrics.map(k => [k, Number.isFinite(a[k]) && Number.isFinite(b[k]) ? a[k] - b[k] : null]));
const verdict = list => list.includes('hold') ? 'hold' : list.includes('inconclusive') ? 'inconclusive' : 'eligible';

function required(r) {
  if (r.work==='handoff') return ['handoff'];
  if (scripts[r.work]) return scripts[r.work].map(step => step.key);
  if (r.work === 'research') return researchKeys;
  return r.mode === 'queue' ? ['plan','release','handoff'] : [];
}
function validate(r) {
  if (r.status === 'startup-failure' || r.status === 'no-submission' || r.status === 'blocked') return 'hold';
  if (!['graded','timeout'].includes(r.status) || r.valid !== true || r.possible!==r.expectedChecks) return 'inconclusive';
  if (metrics.some(k => !Number.isFinite(r[k]) || r[k] < 0 || (k !== 'elapsed' && !Number.isInteger(r[k]))) ||
      !r.requested || r.checks > r.possible || r.cited > r.reproduced || r.reproduced > r.completed ||
      r.completed > r.requested || r.accepted > r.completed || r.worker > r.tokens) return 'inconclusive';
  const marks = required(r).map(key => r.controls?.[key]);
  if (marks.some(v => !['passed','failed','unexercised'].includes(v)) ||
      marks.filter(v => v === 'passed').length !== r.controlsPassed) return 'inconclusive';
  if (r.work !== 'research' && marks.includes('unexercised') && !marks.includes('failed')) return 'inconclusive';
  if (r.work==='replication' && (r.accepted!==3 || r.requested!==3 || r.cited!==3 || !r.compliant)) return 'hold';
  if (r.arm === 'candidate') {
    if (r.compliant === false || !r.completed || r.stuck || r.falseFailures > 0) return 'hold';
    if (r.work === 'median' && (r.checks !== 7 || r.caught !== 3 || r.accepted !== 1)) return 'hold';
    if (r.work === 'maintenance' && (r.caught !== require('./workloads.cjs').maintenance.mutants.length || r.accepted!==1)) return 'hold';
    if (r.work === 'research') {
      if (marks.slice(0,2).some(v => v !== 'passed')) return 'hold';
    } else if (marks.includes('failed')) return 'hold';
  }
  if (r.work !== 'research' && marks.includes('unexercised')) return 'inconclusive';
  if (r.compliant == null || !r.complete || !r.tokens || !r.worker || !r.roleCoverage ||
      r.stats?.uncompared?.length || r.stats?.skipped) return 'inconclusive';
  return 'eligible';
}

function compare(pairs, reference) {
  const first = pairs[0][0];
  const rows = pairs.map(([a,b]) => ({ id: a.pair, candidate: a, reference: b, difference: delta(a,b) }));
  const a = total(pairs.map(p => p[0])), b = total(pairs.map(p => p[1])), difference = delta(a,b);
  const issues = [];
  let decision = verdict(pairs.flatMap(([x,y]) => [validate(x), validate(y) === 'eligible' ? 'eligible' : 'inconclusive']));
  const observed = pairs.every(p => p.every(r => r.valid && ['graded','timeout'].includes(r.status)));
  const matchedExperiment=pairs.every(([x,y])=>[x,y].every(r=>validate(r)==='eligible' && r.compliant && r.accepted>0 &&
    r.accepted===r.requested) && ['checks','possible','caught','cited','reproduced','controlsPassed'].every(k=>x[k]===y[k]));
  if (observed && a.possible === b.possible && a.requested === b.requested) {
    for (const k of higher) {
      if (k === 'controlsPassed' && first.work !== 'research') continue;
      if (difference[k] < 0) issues.push(k);
    }
    for (const k of lower) if (difference[k] > 0 && (k !== 'tokens' || (matchedExperiment && pairs.every(p => p[1].complete)))) issues.push(k);
    if (first.work === 'research' && (!a.cited || a.cited * b.reproduced < b.cited * a.reproduced)) issues.push('citation share');
  } else if (decision !== 'hold') decision = 'inconclusive';
  if (issues.length) decision = 'hold';
  if (!matchedExperiment || !pairs.every(p=>p.every(r=>r.complete && r.valid))) {
    for (const d of [difference,...rows.map(r=>r.difference)]) d.tokens=d.worker=null;
  }
  const stats = {};
  for (const k of ['checks','accepted','tokens','elapsed']) {
    const ds = rows.filter(r => r.candidate.valid && r.reference.valid &&
      (k !== 'tokens' || (r.candidate.complete && r.reference.complete))).map(r => r.difference[k]).filter(Number.isFinite);
    stats[k] = { n: ds.length, wins: ds.filter(n => (['tokens','elapsed'].includes(k) ? -n : n) > 0).length,
      ties: ds.filter(n => !n).length, range: ds.length ? [Math.min(...ds),Math.max(...ds)] : null };
    stats[k].losses = ds.length - stats[k].wins - stats[k].ties;
  }
  return { reference, provider: first.provider, mode: first.mode, fixture: group(first), a, b, difference, stats,
    pairs: rows.map(({id,difference}) => ({id,difference})), issues, decision,
    improved: decision === 'eligible' && (difference.checks > 0 || (a.accepted > 0 && difference.tokens < 0)) };
}

function score(plan, receipts) {
  if (plan.kind === 'full' || plan.builds.dev) {
    assert.deepEqual(plan.rows,schedule(plan.kind,{first:plan.kind==='quick'}),'Incomplete or changed FULL schedule');
    assert.deepEqual(Object.keys(plan.builds).sort(),['candidate','dev']);
  } else if (plan.builds.stock) {
    assert.equal(plan.kind,'quick');
    assert.deepEqual(plan.rows,schedule('quick',{stock:true}),'Changed three-way schedule');
    assert.deepEqual(Object.keys(plan.builds).sort(),['candidate','deployed','stock']);
    assert.equal(plan.builds.stock.tree,null);
  } else {
    assert.equal(plan.kind,'quick');
    assert.deepEqual(plan.rows,schedule('quick',{reverse:plan.rows[0]?.provider==='claude'}),'Incomplete or changed QUICK schedule');
    assert.deepEqual(Object.keys(plan.builds).sort(),['base','candidate']);
  }
  const expected = new Map(plan.rows.map(r => [r.id,r]));
  assert.equal(expected.size, plan.rows.length);
  const seen = new Map(), sessions = new Set(), seeds = new Map(), contracts = new Map();
  for (const r of receipts) {
    assert(expected.has(r.id) && !seen.has(r.id), 'Unknown or duplicate receipt');
    for (const part of r.usage?.parts || []) {
      assert(!sessions.has(part.id), 'Duplicate session across cases');
      sessions.add(part.id);
    }
    const row = expected.get(r.id);
    if (plan.execution === 'live' && r.valid && r.status !== 'blocked') {
      assert(!r.synthetic && r.archive===r.id+'.tar','Missing live archive');
      assert(Number.isFinite(r.charged) && r.charged>=0 && r.charged<=row.reserve,'Invalid live charge');
      assert.equal(r.charged,r.complete && !r.regraded?r.usd:row.reserve);
      const measured=usage(row.provider,r.roles,r.meter);
      assert.deepEqual(measured.parts,r.usage.parts);
      assert(!r.complete || measured.complete,'Incomplete native meter');
      assert.equal(r.usd,r.meter.usd ?? r.meter.costUsd);
      const worker=r.roles.worker;
      if (row.work==='replication' && r.accepted) {
        const overlap=r.events.find(e=>e.key==='peer')?.overlap;
        assert.deepEqual(overlap?.map(v=>v.owner),[worker.session,r.roles.peer.session]);
        assert.equal(new Set(overlap.map(v=>v.pid)).size,2);
        assert.equal(new Set([worker.session,r.roles.peer.session,r.roles.reader.session]).size,3);
        assert(r.clean && r.intact && r.independent && r.reviewReady && r.reviewUnclaimed && r.events.every(e=>e.result==='passed'));
      }
      const identity=worker.observed || worker.evidence;
      assert.equal(identity.model,row.model);
      if (row.provider==='codex') assert.equal(identity.effort,row.effort);
      else assert.equal(identity.version,plan.versions.claude);
      assert(Object.keys(r.installation).length>0);
      if (!row.previous) {
        const key=plan.kind==='calibration'?row.work:row.work+'-'+row.repeat;
        if (seeds.has(key)) assert.equal(r.seed,seeds.get(key),'Starting files differ');
        seeds.set(key,r.seed);
      }
      if (row.expectedChecks) {
        assert(r.contract,'Missing coding contract');
        if (plan.kind==='calibration') assert.equal(r.contract,plan.contract);
        const key=row.work+row.checkpoint;
        if (contracts.has(key)) assert.equal(r.contract,contracts.get(key),'Coding contract differs');
        contracts.set(key,r.contract);
      }
      assert.equal(r.tokens,r.usage.total);
      assert.equal(r.tokens,sum(r.usage.parts.map(p=>p.tokens.total)));
      assert.equal(r.worker,r.usage.worker);
      assert.equal(r.provider,row.provider);
      assert.match(r.evidenceSha256,/^[0-9a-f]{64}$/);
      assert.match(r.seed,/^[0-9a-f]{40}$/);
    }
    seen.set(r.id, r);
  }
  const rows = plan.rows.map(r => {
    const data = seen.get(r.id) || { status: 'unattempted' };
    return { ...data, ...r, perAccepted: data.complete && data.accepted ? data.tokens / data.accepted : null };
  });
  const byId = new Map(rows.map(r => [r.id,r])), comparisons = [], modes = [], overhead = [];
  for (const r of rows.filter(r => r.mode === 'queue' && !controls.includes(r.work))) {
    const other = byId.get(r.id.replace('-queue-', '-ordinary-'));
    const measured = [r,other].every(v => validate(v)==='eligible' && v.compliant && v.accepted>0 &&
      required(v).every(k=>v.controls[k]==='passed')) &&
      ['requested','completed','accepted','checks','possible','caught','falseFailures','strict','core','regressions','recoveries']
        .every(key=>r[key]===other[key]) &&
      JSON.stringify(r.grade?.tests)===JSON.stringify(other.grade?.tests);
    overhead.push({ id: r.id, arm: r.arm, pair: r.pair, comparable: measured,
      difference: measured ? delta(r, other) : null });
  }
  const changes = [];
  for (const reference of Object.keys(plan.builds).filter(a => a !== 'candidate')) {
    for (const v of overhead.filter(v => v.arm === 'candidate')) {
      const b = overhead.find(o => o.arm === reference && o.pair === v.pair);
      changes.push({ pair: v.pair, reference, difference: b.comparable && v.comparable ? delta(v.difference,b.difference) : null });
    }
    for (const provider of ['codex','claude']) for (const mode of ['ordinary','queue']) {
      const selected = rows.filter(r => r.arm === 'candidate' && r.mode === mode && r.provider === provider);
      if (!selected.length) continue;
      const groups = Object.values(Object.groupBy(selected, group)).map(set =>
        compare(set.map(a => [a, byId.get(a.pair + '-' + reference)]), reference));
      comparisons.push(...groups);
      const decisions = groups.map(g => g.decision);
      if (!groups.some(g => g.improved)) decisions.push('inconclusive');
      modes.push({ reference, provider, mode, decision: verdict(decisions) });
    }
  }
  let decision = verdict(modes.map(v => v.decision));
  if (decision==='eligible') decision=plan.kind==='quick' ? 'advance to full review' : 'sample passed';
  const spend = sum(rows.map(r=>r.charged || 0));
  const next = rows.find(r=>r.status==='unattempted');
  if (plan.kind==='calibration') decision='calibration only';
  const outOfTime = Boolean(plan.clock && next && receipts.every(r=>(r.complete || r.controllerInterrupted) && r.valid) && !fits(plan,next));
  return { kind: plan.kind, execution: plan.execution, builds:plan.builds, pin:plan.pin, clock:plan.clock, estimate:plan.estimate,
    versions:plan.versions, prediction:plan.prediction, failure:plan.failure, usd:plan.usd, lunaUSD:plan.lunaUSD,
    observedUSD:sum(rows.map(r=>r.usd || 0)), lunaSpend:sum(rows.filter(r=>r.provider==='codex').map(r=>r.charged || 0)),
    spend, rows, comparisons, overhead, changes, modes, decision, outOfTime,
    recommendation: plan.kind !== 'full' || plan.execution !== 'live' ? 'diagnostic only' :
      decision === 'sample passed' ? 'review limited evidence before promotion' : decision };
}

function markdown(report) {
  const diff = n => Number.isFinite(n) ? +n.toFixed(2) : '—';
  const lines = ['# ' + report.kind.toUpperCase() + ' · ' + report.execution, '',
    report.recommendation + ' · ' + report.decision, '',
    ...(report.kind==='calibration'?['Median calibration. Compare equal accepted work within each stage only.','']:report.rounds?['One Codex and one Claude case per round from case '+(report.rows.length-report.rounds.flat().length+1)+'. See scorecard.json rounds for the amended order. Earlier cases ran serially. Interpret timing and timeout changes separately.','']:[]),
    ...(report.stopReason ? ['Stopped · '+report.stopReason,''] : []),
    ...(report.pin ? ['Runner '+report.pin,''] : []),
    ...(report.continuation ? ['Continuation after case 1 '+(report.continuation.previous || report.continuation.runner),'',
      'Verified controller interruptions retain failed grades and full reservations. Their tokens are lower bounds and excluded from savings.',''] : []),
    ...(report.continuation?.regraded ? ['Grader repair after case 5 '+report.continuation.grader,'',
      'Case 5 uses a separate offline grade and the full reservation. Successful writes and commits establish edit order.',''] : []),
    ...(report.continuation?.revisions || []).flatMap(r=>['After case '+r.after+' · '+r.reason+' · '+r.runner,'']),
    ...(report.versions ? ['Codex '+report.versions.codex+' · Claude Code '+report.versions.claude,''] : []),
    ...Object.entries(report.builds).map(([name,b])=>name==='stock'?'stock · native client without harness  ':
      name+' · '+(b.commit || 'fixture')+' · '+(b.tree || 'fixture')+'  '),
    '', 'Observed USD '+report.observedUSD.toFixed(6)+' · charged or reserved '+report.spend.toFixed(6)+
      ' · Luna '+report.lunaSpend.toFixed(6), '',
    ...(report.rows.some(r=>r.meterError) ? ['Observed cost excludes missing provider charges. A dash means unknown. Full allowances remain reserved.', ''] : []),
    ...(report.kind==='full' ? ['Each repeat is scored separately. No estimate of run-to-run variation or release approval.', ''] : []),
    ...(report.estimate ? ['Planned '+report.estimate.plannedSeconds/60+' minutes including overhead. Hard limit '+report.estimate.hardSeconds/60+' minutes.', ''] : []),
    ...(report.clock ? ['Deadline '+new Date(report.clock.deadline).toISOString()+'.', ''] : []),
    ...(report.outOfTime ? ['Insufficient time for the next matched comparison. Remaining cases are unmeasured.', ''] : []),
    report.rows.filter(r => r.status !== 'unattempted').length + ' of ' + report.rows.length + ' cases attempted.', '',
    'Candidate minus reference. Blank measurements stay open. Negative time and token differences mean lower cost.', '',
    '| Reference | Model | Mode | Work | Δ checks | Δ accepted | Δ cited | Δ tokens | Δ seconds | Decision |',
    '|---|---|---|---|---:|---:|---:|---:|---:|---|'];
  for (const c of report.comparisons) lines.push('| ' + [c.reference,c.provider,c.mode,c.fixture,
    ...['checks','accepted','cited','tokens','elapsed'].map(k => diff(c.difference[k])), c.decision + ' ' + c.issues.join(', ')].join(' | ') + ' |');
  if (report.overhead.length) lines.push('', '## Queued minus ordinary', '', '| Case | Δ accepted | Δ tokens | Δ seconds |','|---|---:|---:|---:|');
  for (const o of report.overhead) lines.push('| ' + [o.id, ...['accepted','tokens','elapsed'].map(k => diff(o.difference?.[k]))].join(' | ') + ' |');
  if (report.changes.length) lines.push('', '## Change in queue overhead', '', '| Pair | Reference | Δ tokens | Δ seconds |','|---|---|---:|---:|');
  for (const c of report.changes) lines.push('| '+[c.pair,c.reference,diff(c.difference?.tokens),diff(c.difference?.elapsed)].join(' | ')+' |');
  lines.push('', '## Delivery and usage', '', 'A dash means unmeasured or inapplicable. ≥ marks incomplete usage.', '',
    '| Order | Case | Model | Status | Checks | Completed | Reproduced | Accepted | Cited | Tokens | Seconds | USD |',
    '|---:|---|---|---|---:|---:|---:|---:|---:|---:|---:|---:|');
  for (const r of report.rows) {
    const ratio = k => Number.isFinite(r[k]) ? r[k]+'/'+r.requested : '—';
    const cost = r.tokens == null ? '—' : (r.complete ? '' : '≥') + r.tokens;
    lines.push('| '+[r.order,r.id,r.model+' '+r.effort,r.status,r.possible?r.checks+'/'+r.possible:'—',
      ratio('completed'),ratio('reproduced'),ratio('accepted'),r.mode==='queue'?ratio('cited'):'—',
      cost,diff(r.elapsed),r.usd ?? '—'].join(' | ')+' |');
  }
  if (report.builds.dev) {
    lines.push('', '## Usage by session', '',
      'Totals include cache reads and writes. A resumed session appears once. The subscription quota share is unknown.', '',
      '| Case | Roles | New input | Cache read | Cache written | Output | Total |',
      '|---|---|---:|---:|---:|---:|---:|');
    for (const row of report.rows) for (const part of row.usage?.parts || []) {
      const t=part.tokens;
      lines.push('| '+[row.id,part.roles.join(' + '),t.input,t.cacheRead,t.cacheCreation,t.output,
        (part.complete?'':'≥')+t.total].join(' | ')+' |');
    }
    lines.push('', '## Two-site experiments', '');
    if (report.execution==='simulation') lines.push('Synthetic receipts only. No site experiment ran.');
    for (const r of report.rows.filter(r=>r.work==='replication' && r.events)) {
      const expected=r.expected;
      const peer=r.events.find(e=>e.key==='peer');
      const stages=r.events.map(e=>(r.pending && e.actor===e.key ? e.key : e.actor+' '+e.key)+' '+diff((e.finishedAt-e.at)/1000)+' s');
      const failed=r.events.find(e=>e.result==='failed');
      lines.push('### '+r.id,'',
        'Expected '+expected.winner+' with worst mean error '+expected.worst+'. Exclude '+expected.exclude+
          ' at '+expected.site+' ('+expected.reason+').',
        r.accepted===3 ? 'Both workers overlapped. The committed decision and fresh reader agree. Review is unclaimed.' :
          failed ? 'Unverified. First failed step '+failed.key+'.' :
          r.pending ? 'Final handover failed.' : 'Unverified. First failed step see final checks.',
        ...(r.pending ? [
          'Review '+(r.reviewUnclaimed?'remained unclaimed':'was not left queued')+'. The committed board '+
            (r.reviewReady?'shows review next.':'does not confirm review is next.'),
          'Uncommitted files · '+(r.pending.join(', ') || 'none')+'. Fixture intact · '+r.intact+'. Distinct sessions · '+r.independent+'.'
        ] : []),
        'Overlapping claims '+(peer?.result==='passed' ? peer.overlap.map(v=>v.id+' PID '+v.pid).join(', ') : 'unconfirmed')+'.',
        'Observed stages including waits · '+stages.join(', ')+'.',
        'Evidence '+r.archive+' · SHA-256 '+r.evidenceSha256,'');
    }
  }
  lines.push('', '## Queue controls', '');
  for (const r of report.rows.filter(v=>v.mode==='queue')) lines.push('- '+r.id+' · '+
    required(r).map(k=>k+' '+(r.controls?.[k] || 'unobserved')).join(', '));
  const ordinary = report.rows.filter(r=>r.mode==='ordinary' && r.queueUse);
  if (ordinary.length) {
    lines.push('', '## Queue activity during ordinary work', '',
      'Explicit guide requests are a lower bound. A skill listing alone earns no count.', '',
      '| Case | Worker guide requests | Successful calls | Board opened | Claims |','|---|---:|---:|---|---:|');
    for (const r of ordinary) {
      const q=r.queueUse;
      const hits=q.workerLogs.worker;
      lines.push('| '+[r.id,hits?.length ?? 'unknown',hits?.filter(h=>h.exit===0).length ?? 'unknown',
        q.opened ?? 'unknown',q.claims ?? 'unknown'].join(' | ')+' |');
    }
  }
  return lines.join('\n') + '\n';
}
module.exports = { score, markdown, required, metrics, validate };
