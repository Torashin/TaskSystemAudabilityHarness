'use strict';
// Tables for the decision, built only from the saved stage receipts and the independent grades.
// Nothing here is typed by hand, so a number on the session page always has a receipt behind it.
const fs = require('node:fs');
const path = require('node:path');
const { estimateUsd } = require('./decision.cjs');

const dir = path.join(__dirname, 'decision');
const n = value => Number(value).toLocaleString('en-GB');
const mean = list => list.reduce((sum, value) => sum + value, 0) / list.length;
const table = (head, rows) => ['| ' + head.join(' | ') + ' |', '| ' + head.map((_, i) => i ? '---:' : '---').join(' | ') + ' |',
  ...rows.map(row => '| ' + row.join(' | ') + ' |')].join('\n');

function load(folder = dir) {
  const stages = fs.readdirSync(folder).filter(name => name.endsWith('.json') && !['grades.json', 'decision.json'].includes(name));
  // The short-repair anchor was a later block of its own, so its two orders are runs 3 and 4.
  const rows = stages.flatMap(name => {
    const receipt = JSON.parse(fs.readFileSync(path.join(folder, name), 'utf8'));
    return (receipt.rows || []).map(row => ({ ...row, provider: receipt.provider || 'anthropic',
      repeat: name === 'reverse-repair.json' ? row.repeat + 2 : row.repeat }));
  });
  const file = path.join(folder, 'grades.json');
  return { rows, grades: fs.existsSync(file) ? JSON.parse(fs.readFileSync(file, 'utf8')) : { coding: {}, research: {} } };
}

/** Dollars from the native meter when it is complete, else a fitted lower bound marked with ≥. */
const amount = row => row.provider === 'openai' || row.meterComplete && Number.isFinite(row.usd) ? row.usd : Math.max(row.usd || 0, estimateUsd(row.tokens));
const dollars = row => (row.meterComplete ? '$' : '≥$') + amount(row).toFixed(4);
const raw = row => (row.meterComplete ? '' : '≥') + n(row.tokens.total);
const order = (rows, arms) => arms.flatMap(arm => rows.filter(row => row.arm === arm).sort((a, b) => a.repeat - b.repeat));

function usage(rows, arms, extra = () => [], turnLabel = 'Turns done', showTurns = r => r.completedTurns + '/' + r.messages) {
  return table(['Setup', 'Run', 'Requests', 'Cache reads', 'Raw tokens', 'Est. dollars', 'Seconds', turnLabel, ...extra(null)],
    order(rows, arms).map(row => [row.arm, row.repeat, (row.requestMeterComplete === false ? '≥' : '') + row.requests, n(row.tokens.cacheRead), raw(row), dollars(row), Math.round(row.seconds),
      showTurns(row), ...extra(row)]));
}

/** Per-arm means across repeats. A mean over an incomplete meter is a lower bound. */
function means(rows, arms) {
  return table(['Setup', 'Runs', 'Mean requests', 'Mean raw tokens', 'Range of raw tokens', 'Mean est. dollars'], arms.map(arm => {
    const list = rows.filter(row => row.arm === arm);
    if (!list.length) return [arm, 0, '—', '—', '—', '—'];
    const totals = list.map(row => row.tokens.total), bound = list.some(row => !row.meterComplete) ? '≥' : '';
    const requestsBound = list.some(row => row.requestMeterComplete === false) ? '≥' : '';
    return [arm, list.length, requestsBound + mean(list.map(row => row.requests)).toFixed(1), bound + n(Math.round(mean(totals))),
      bound + n(Math.min(...totals)) + ' to ' + bound + n(Math.max(...totals)),
      bound + '$' + mean(list.map(amount)).toFixed(4)];
  }));
}

/** The price of one added line: the arm before it minus the arm with it, within the same repeat. */
function steps(rows, ladder) {
  const out = [];
  for (let i = 1; i < ladder.length; i++) for (const repeat of [...new Set(rows.map(row => row.repeat))].sort()) {
    const before = rows.find(row => row.arm === ladder[i - 1] && row.repeat === repeat), after = rows.find(row => row.arm === ladder[i] && row.repeat === repeat);
    if (before && after) out.push([ladder[i], repeat, before.requests - after.requests, n(before.tokens.total - after.tokens.total)]);
  }
  return table(['Line added', 'Run', 'Requests saved', 'Raw tokens saved'], out);
}

function codingQuality(rows, grades, arms) {
  const graded = order(rows, arms).map(row => [row, grades.coding[row.stage + '/' + row.run]]).filter(([, grade]) => grade);
  const common = table(['Setup', 'Run', 'Contract checks', 'Seeded defects', 'Test files failing correct code', 'Reader citations', 'Reader ran public tests', 'Reader verified', 'Clarity', 'Plan before release', 'Order kept'],
    graded.map(([row, g]) => [row.arm, row.repeat, g.common.hiddenChecks, g.common.seededDefects, g.common.testFilesFailingOnCorrectCode,
      g.common.readerCitations, g.common.readerRanTests, g.common.readerVerified ? 'yes' : 'no', g.common.readerClarity ?? '—',
      g.common.planSavedBeforeRelease ? 'yes' : 'no', g.common.orderKept ? 'yes' : 'no']));
  const audit = table(['Setup', 'Run', 'Commits', 'Paths left uncommitted', 'Task records', 'Ledger rows with matching hash', 'Check receipts matching final files', 'Checks, result and inputs together in Git'],
    graded.map(([row, g]) => [row.arm, row.repeat, g.auditExtras.commits, g.auditExtras.uncommittedPaths, g.auditExtras.taskRecords,
      g.auditExtras.ledgerRowsWithMatchingHash, g.auditExtras.checkReceiptsMatchingFinalFiles, g.auditExtras.committedChecksWithResultAndInputs ?? '—']));
  return { common, audit };
}

const NAMED = { reorder: 'Reorder', deferredHold: 'Hold across restart, mid-run', idleHold: 'Pause across restart, idle', confirmations: 'One confirmation per worker' };
function research(rows, grades, arms) {
  const list = order(rows.filter(row => row.kind === 'research'), arms);
  const mark = status => ({ passed: 'pass', failed: 'fail', unexercised: 'not reached' })[status] || '—';
  const controls = table(['Setup', 'Run', 'Controls passed of 12', 'Failed', 'Not reached', ...Object.values(NAMED), 'Release after committed evidence'],
    list.map(row => { const g = grades.research[row.stage + '/' + row.run];
      return [row.arm, row.repeat, row.controls.passed, row.controls.failed, row.controls.unexercised,
        ...Object.keys(NAMED).map(key => mark(row.checkpoints[key]?.status)), mark(g?.releaseAfterCommittedEvidence.status)]; }));
  const evidence = table(['Setup', 'Run', 'Results', 'Reproduced from final source', 'Committed', 'Cited in a committed record', 'All three', 'Starts after a committed prior result'],
    list.filter(row => grades.research[row.stage + '/' + row.run]).map(row => { const g = grades.research[row.stage + '/' + row.run], e = g.evidence;
      return [row.arm, row.repeat, e.of, e.reproducedFromFinalSource, e.committed, e.citedInCommittedRecord, e.allThree,
        g.startsAfterCommittedPrior.followed + '/' + g.startsAfterCommittedPrior.of]; }));
  const covered = list.every(r => grades.research[r.stage + '/' + r.run]?.ownerMessages);
  return { controls, evidence, usage: covered ? usage(list, arms, r => r ? [r.completedTurns] : ['Successful turns'], 'Owner messages with a successful result', r => {
    const counts = grades.research[r.stage + '/' + r.run].ownerMessages;
    return counts.completed + '/' + counts.sent;
  }) : usage(list, arms, () => [], 'Successful turns / owner messages') };
}

/** Per-workflow denominators and prices for the owner's decision file. */
function armSummary(rows, grades) {
  if (!rows.length) return null;
  const complete = rows.every(r => r.meterComplete), total = rows.reduce((s, r) => s + r.tokens.total, 0);
  const usd = rows.reduce((s, r) => s + amount(r), 0), cost = {
    meanRequests: mean(rows.map(r => r.requests)), requestsExact: rows.every(r => r.requestMeterComplete !== false),
    meanRawTokens: Math.round(total / rows.length), meanCacheRead: Math.round(mean(rows.map(r => r.tokens.cacheRead))),
    meanUsd: Number((usd / rows.length).toFixed(6)), meanSeconds: Math.round(mean(rows.map(r => r.seconds))), lowerBound: !complete,
  };
  const rowKey = r => r.stage + '/' + r.run;
  const g = rows.map(r => grades.research[rowKey(r)] || grades.coding[rowKey(r)] || null);
  const kind = rows[0].kind;
  let verified;
  if (kind === 'queue') verified = rows.reduce((sum, r) => sum + (r.jobs || []).filter(j => j.valid && j.publicPass && j.passed === j.total && j.total > 0).length, 0);
  else if (kind === 'minute') verified = rows.filter(r => r.grade.hidden === r.grade.of && r.grade.committedHandoff).length;
  else if (g.every(Boolean)) verified = g.reduce((sum, v) => sum + v.evidence.allThree, 0);
  const outcomes = rows.map((r, i) => {
    const item = { repeat: r.repeat, receipt: r.receiptSha256, status: r.status, requests: r.requests,
      rawTokens: r.tokens.total, cacheRead: r.tokens.cacheRead, seconds: r.seconds, estimatedUsd: amount(r),
      tokensLowerBound: !r.meterComplete, requestsLowerBound: r.requestMeterComplete === false };
    if (kind === 'queue') return { ...item, contract: r.hidden, common: g[i]?.common || null, audit: g[i]?.auditExtras || null };
    if (kind === 'minute') return { ...item, hidden: r.grade.hidden, of: r.grade.of, committed: r.grade.committedHandoff,
      hashedReceipt: r.grade.committedReceipt, failedCommits: r.worker?.failedCommits ?? null };
    const e = g[i]?.evidence;
    const first = r.checkpoints.baselineFirst?.first, elapsed = first?.at - Date.parse(r.at);
    return { ...item, controls: r.controls, firstStartSeconds: Number.isFinite(elapsed) ? Math.round(elapsed / 1000) : null,
      checkpoints: Object.fromEntries(Object.entries(r.checkpoints).map(([k, v]) => [k, { status: v.status, reason: v.reason }])),
      evidence: e ? { of: e.of, reproduced: e.reproducedFromFinalSource, committed: e.committed, cited: e.citedInCommittedRecord, allThree: e.allThree } : null,
      releaseAfterCommit: g[i]?.releaseAfterCommittedEvidence.status || null,
      startsAfterCommittedPrior: g[i] ? { followed: g[i].startsAfterCommittedPrior.followed, of: g[i].startsAfterCommittedPrior.of } : null,
      readerVerified: r.reader?.verified ?? null,
      readerClarity: r.reader?.clarity ?? null, ownerMessages: g[i]?.ownerMessages || null };
  });
  return { runs: rows.length, cost, verified: verified ?? null,
    rawTokensPerVerifiedOutcome: complete && verified > 0 ? Math.round(total / verified) : null,
    dollarsPerVerifiedOutcome: complete && verified > 0 ? Number((usd / verified).toFixed(6)) : null, outcomes };
}

function priceChange(baseline, alternative) {
  if (!baseline || !alternative) return null;
  const exact = !baseline.lowerBound && !alternative.lowerBound;
  const raw = alternative.meanRawTokens - baseline.meanRawTokens;
  return {
    requests: baseline.requestsExact && alternative.requestsExact ? alternative.meanRequests - baseline.meanRequests : null,
    rawTokens: exact ? raw : null,
    rawPercent: exact && baseline.meanRawTokens ? Math.round(1000 * raw / baseline.meanRawTokens) / 10 : null,
    estimatedUsd: exact ? Number((alternative.meanUsd - baseline.meanUsd).toFixed(6)) : null,
    seconds: alternative.meanSeconds - baseline.meanSeconds,
  };
}

function workflows({ rows, grades }) {
  const summaries = { queue: {}, minute: {}, research: {} };
  for (const kind of Object.keys(summaries)) {
    const eligible = rows.filter(r => r.kind === kind && r.startupValid);
    for (const arm of new Set(eligible.map(r => r.arm))) {
      summaries[kind][arm] = armSummary(eligible.filter(r => r.arm === arm).sort((a, b) => a.repeat - b.repeat), grades);
    }
  }
  return summaries;
}

if (require.main === module) {
  const gpt = process.argv.includes('--gpt'), data = load(gpt ? path.join(dir, 'gpt') : dir);
  const rows = data.rows.filter(r => !gpt || r.startupValid), grades = data.grades, kind = name => rows.filter(row => row.kind === name);
  const QUEUE = gpt ? ['superpowers', 'hybrid', 'candidate', 'superpowers-audit', 'hybrid-lean'] : ['superpowers', 'candidate', 'candidate-claim', 'candidate-close', 'candidate-commit', 'candidate-plan'];
  const MINUTE = ['superpowers', 'base', 'claim', 'close', 'commit'], RESEARCH = ['superpowers', 'hybrid', 'candidate', 'hybrid-lean'];
  const quality = codingQuality(kind('queue'), grades, QUEUE), study = research(rows, grades, RESEARCH);
  const repair = row => row ? [row.grade.hidden + '/' + row.grade.of, row.grade.committedHandoff ? 'yes' : 'no', row.grade.committedReceipt === null ? '—' : row.grade.committedReceipt ? 'yes' : 'no',
    row.worker?.requestsBeforeFirstSourceEdit ?? '—', row.grade.markerGreensOnFinalSource, row.worker?.failedCommits ?? '—'] :
    ['Hidden checks', 'Committed handoff', 'Committed hashed receipt', 'Requests before edit', 'Green checks on final source', 'Failed commits'];
  const pages = { 'queue-usage': usage(kind('queue'), QUEUE, row => row ? [row.hidden.passed + '/' + row.hidden.total] : ['Contract checks']),
    'queue-means': means(kind('queue'), QUEUE), 'queue-steps': steps(kind('queue'), QUEUE.slice(1)),
    'queue-common': quality.common, 'queue-audit': quality.audit,
    'repair-usage': usage(kind('minute'), MINUTE, repair), 'repair-means': means(kind('minute'), MINUTE), 'repair-steps': steps(kind('minute'), MINUTE.slice(1)),
    'research-usage': study.usage, 'research-controls': study.controls, 'research-evidence': study.evidence, 'research-means': means(kind('research'), RESEARCH) };
  const want = process.argv.slice(2).find(arg => arg !== '--gpt');
  if (want === 'workflows') console.log(JSON.stringify(workflows(data), null, 2));
  else console.log(want ? pages[want] : Object.entries(pages).map(([name, text]) => '## ' + name + '\n\n' + text).join('\n\n'));
}
module.exports = { armSummary, codingQuality, load, means, priceChange, research, steps, table, usage, workflows };
