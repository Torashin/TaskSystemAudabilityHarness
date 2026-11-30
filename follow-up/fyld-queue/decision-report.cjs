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
  const rows = stages.flatMap(name => (JSON.parse(fs.readFileSync(path.join(folder, name), 'utf8')).rows || [])
    .map(row => name === 'reverse-repair.json' ? { ...row, repeat: row.repeat + 2 } : row));
  const file = path.join(folder, 'grades.json');
  return { rows, grades: fs.existsSync(file) ? JSON.parse(fs.readFileSync(file, 'utf8')) : { coding: {}, research: {} } };
}

/** Dollars from the native meter when it is complete, else a fitted lower bound marked with ≥. */
const dollars = row => row.meterComplete && Number.isFinite(row.usd) ? '$' + row.usd.toFixed(4) : '≥$' + Math.max(row.usd || 0, estimateUsd(row.tokens)).toFixed(4);
const raw = row => (row.meterComplete ? '' : '≥') + n(row.tokens.total);
const order = (rows, arms) => arms.flatMap(arm => rows.filter(row => row.arm === arm).sort((a, b) => a.repeat - b.repeat));

function usage(rows, arms, extra = () => []) {
  return table(['Setup', 'Run', 'Requests', 'Cache reads', 'Raw tokens', 'Est. dollars', 'Seconds', 'Turns done', ...extra(null)],
    order(rows, arms).map(row => [row.arm, row.repeat, row.requests, n(row.tokens.cacheRead), raw(row), dollars(row), Math.round(row.seconds),
      row.completedTurns + '/' + row.messages, ...extra(row)]));
}

/** Per-arm means across repeats. A mean over an incomplete meter is a lower bound. */
function means(rows, arms) {
  return table(['Setup', 'Runs', 'Mean requests', 'Mean raw tokens', 'Range of raw tokens', 'Mean est. dollars'], arms.map(arm => {
    const list = rows.filter(row => row.arm === arm);
    if (!list.length) return [arm, 0, '—', '—', '—', '—'];
    const totals = list.map(row => row.tokens.total), bound = list.some(row => !row.meterComplete) ? '≥' : '';
    return [arm, list.length, mean(list.map(row => row.requests)).toFixed(1), bound + n(Math.round(mean(totals))),
      n(Math.min(...totals)) + ' to ' + n(Math.max(...totals)),
      bound + '$' + mean(list.map(row => row.meterComplete ? row.usd : Math.max(row.usd || 0, estimateUsd(row.tokens)))).toFixed(4)];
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
  const common = table(['Setup', 'Run', 'Contract checks', 'Seeded defects', 'Test files failing correct code', 'Reader citations', 'Reader verified', 'Clarity', 'Plan before release'],
    graded.map(([row, g]) => [row.arm, row.repeat, g.common.hiddenChecks, g.common.seededDefects, g.common.testFilesFailingOnCorrectCode,
      g.common.readerCitations, g.common.readerVerified ? 'yes' : 'no', g.common.readerClarity ?? '—', g.common.planSavedBeforeRelease ? 'yes' : 'no']));
  const audit = table(['Setup', 'Run', 'Commits', 'Paths left uncommitted', 'Task records', 'Ledger rows with matching hash', 'Check receipts matching final files'],
    graded.map(([row, g]) => [row.arm, row.repeat, g.auditExtras.commits, g.auditExtras.uncommittedPaths, g.auditExtras.taskRecords,
      g.auditExtras.ledgerRowsWithMatchingHash, g.auditExtras.checkReceiptsMatchingFinalFiles]));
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
  return { controls, evidence, usage: usage(list, arms) };
}

if (require.main === module) {
  const { rows, grades } = load(), kind = name => rows.filter(row => row.kind === name);
  const QUEUE = ['superpowers', 'candidate', 'candidate-claim', 'candidate-close', 'candidate-commit', 'candidate-plan'];
  const MINUTE = ['superpowers', 'base', 'claim', 'close', 'commit'], RESEARCH = ['superpowers', 'hybrid', 'candidate'];
  const quality = codingQuality(kind('queue'), grades, QUEUE), study = research(rows, grades, RESEARCH);
  const repair = row => row ? [row.grade.hidden + '/' + row.grade.of, row.grade.committedHandoff ? 'yes' : 'no', row.grade.committedReceipt === null ? '—' : row.grade.committedReceipt ? 'yes' : 'no',
    row.worker?.requestsBeforeFirstSourceEdit ?? '—', row.grade.markerGreensOnFinalSource, row.worker?.failedCommits ?? '—'] :
    ['Hidden checks', 'Committed handoff', 'Committed hashed receipt', 'Requests before edit', 'Green checks on final source', 'Failed commits'];
  const pages = { 'queue-usage': usage(kind('queue'), QUEUE, row => row ? [row.hidden.passed + '/' + row.hidden.total] : ['Contract checks']),
    'queue-means': means(kind('queue'), QUEUE), 'queue-steps': steps(kind('queue'), QUEUE.slice(1)),
    'queue-common': quality.common, 'queue-audit': quality.audit,
    'repair-usage': usage(kind('minute'), MINUTE, repair), 'repair-means': means(kind('minute'), MINUTE), 'repair-steps': steps(kind('minute'), MINUTE.slice(1)),
    'research-usage': study.usage, 'research-controls': study.controls, 'research-evidence': study.evidence, 'research-means': means(kind('research'), RESEARCH) };
  const want = process.argv[2];
  console.log(want ? pages[want] : Object.entries(pages).map(([name, text]) => '## ' + name + '\n\n' + text).join('\n\n'));
}
module.exports = { codingQuality, load, means, research, steps, table, usage };
