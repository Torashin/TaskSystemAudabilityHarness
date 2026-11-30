'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const { codingQuality, means, research, steps, usage } = require('./decision-report.cjs');

const row = (arm, repeat, total, requests, more = {}) => ({ arm, repeat, requests, seconds: 100.4, completedTurns: 3, messages: 3, meterComplete: true,
  usd: 0.05, tokens: { cacheCreation: 1000, cacheRead: total - 2000, output: 1000, total }, ...more });

test('usage rows keep the arm order and mark an incomplete meter as a lower bound', () => {
  const rows = [row('candidate', 1, 2000000, 36), row('superpowers', 2, 1300000, 31), row('superpowers', 1, 1400000, 32, { meterComplete: false, usd: null })];
  const text = usage(rows, ['superpowers', 'candidate']).split('\n');
  assert.equal(text.length, 5);
  assert.match(text[2], /^\| superpowers \| 1 \| 32 \| 1,398,000 \| ≥1,400,000 \| ≥\$0\.0129 \| 100 \| 3\/3 \|$/);
  assert.match(text[3], /^\| superpowers \| 2 \| 31 \| 1,298,000 \| 1,300,000 \| \$0\.0500 /);
  assert.match(text[4], /^\| candidate \| 1 \| 36 /);
  const average = means(rows, ['superpowers', 'candidate', 'hybrid']).split('\n');
  assert.match(average[2], /^\| superpowers \| 2 \| 31\.5 \| ≥1,350,000 \| 1,300,000 to 1,400,000 \|/);
  assert.match(average[4], /^\| hybrid \| 0 \| — /);
});

test('a line is priced against the arm before it within the same run', () => {
  const rows = [row('base', 1, 400000, 12), row('claim', 1, 350000, 11), row('base', 2, 500000, 16), row('claim', 2, 360000, 12), row('close', 2, 300000, 10)];
  assert.deepEqual(steps(rows, ['base', 'claim', 'close']).split('\n').slice(2),
    ['| claim | 1 | 1 | 50,000 |', '| claim | 2 | 4 | 140,000 |', '| close | 2 | 2 | 60,000 |']);
});

test('the common coding outcome and the audit extras are separate tables', () => {
  const rows = [row('candidate', 1, 1, 1, { stage: 's', run: 'r1' }), row('superpowers', 1, 1, 1, { stage: 's', run: 'r2' })];
  const grade = (commits, records) => ({ common: { hiddenChecks: '75/75', seededDefects: '13/13', testFilesFailingOnCorrectCode: 0, readerCitations: '3/3',
    readerVerified: true, readerClarity: 4, planSavedBeforeRelease: true },
    auditExtras: { commits, uncommittedPaths: 0, taskRecords: records, ledgerRowsWithMatchingHash: records, checkReceiptsMatchingFinalFiles: records } });
  const { common, audit } = codingQuality(rows, { coding: { 's/r1': grade(3, 3) } }, ['superpowers', 'candidate']);
  assert.deepEqual(common.split('\n').slice(2), ['| candidate | 1 | 75/75 | 13/13 | 0 | 3/3 | yes | 4 | yes |']);
  assert.deepEqual(audit.split('\n').slice(2), ['| candidate | 1 | 3 | 0 | 3 | 3 | 3 |']);
  assert.doesNotMatch(common, /Commits|Task records/);
});

test('research rows report the twelve controls, the four named ones and the committed-evidence check', () => {
  const status = s => ({ status: s });
  const rows = [row('hybrid', 1, 1, 1, { kind: 'research', stage: 's', run: 'r1', controls: { passed: 7, failed: 2, unexercised: 3 },
    checkpoints: { reorder: status('passed'), deferredHold: status('unexercised'), idleHold: status('failed'), confirmations: status('passed') } })];
  const grades = { research: { 's/r1': { releaseAfterCommittedEvidence: status('passed'), startsAfterCommittedPrior: { followed: 3, of: 4 },
    evidence: { of: 5, reproducedFromFinalSource: 5, committed: 4, citedInCommittedRecord: 4, allThree: 4 } } } };
  const out = research(rows, grades, ['hybrid']);
  assert.deepEqual(out.controls.split('\n').slice(2), ['| hybrid | 1 | 7 | 2 | 3 | pass | not reached | fail | pass | pass |']);
  assert.deepEqual(out.evidence.split('\n').slice(2), ['| hybrid | 1 | 5 | 5 | 4 | 4 | 4 | 3/4 |']);
});
