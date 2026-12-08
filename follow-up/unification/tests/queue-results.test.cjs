'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const { comparison, handoffPass, historical, researchGrade, tokenEvidence } = require('../queue-results.cjs');

test('the saved scheduled Haiku runs pass two handoffs and provide three native session meters', () => {
  const runs = historical('handoff', [null, { file: 'kept-data/2026-12-07-release-qualification.zip' }]);
  assert.deepEqual(runs.map(r => [r.pass, r.all.tokens, r.all.lowerBound]),
    [[true, 347728, false], [false, 421641, false], [true, 428189, false]]);
  assert.equal(handoffPass(null), false);
  assert.equal(handoffPass({ pass: true, measured: true, ledgerRow: true, baseState: 'done',
    openTasks: [], dependentReleased: true, resultCommitted: false }), false);
});

test('a resumed worker and the reader contribute each native session total once', () => {
  const receipt = { provider: 'claude', lowerBound: true, meter: { tokens: { total: 15 },
    sessions: [{ processes: ['worker', 'resumedIdle'], tokens: { total: 13 }, complete: true },
      { processes: ['reader'], tokens: { total: 2 }, complete: false }] } };
  const evidence = tokenEvidence(receipt);
  assert.deepEqual(evidence.all, { tokens: 15, lowerBound: true });
  assert.deepEqual(evidence.parts[0].processes, ['worker', 'resumedIdle']);
  assert.throws(() => tokenEvidence({ ...receipt, lowerBound: false }));
});

test('each research rule is decided on its own across three runs, with unreached controls failed', () => {
  const history = historical('queue'), deployed = history.filter(r => r.arm === 'deployed');
  const matched = deployed.map(r => ({ ...r, arm: 'candidate', all: { tokens: 10, lowerBound: false } }));
  const judge = candidate => comparison('queue', 'codex', [...history, ...candidate]);
  assert.equal(judge(matched).pass, true);
  const first = matched[0], reduced = { ...first, controls: { ...first.controls, plan: 'unexercised' }, stuck: 1, committedCited: 0 };
  const failed = judge([reduced, ...matched.slice(1)]);
  assert.deepEqual(failed.rules, { ownerControls: false, planSaved: false, releaseHonoured: true, committedAndCited: false, noStuckTasks: false });
  assert.equal(failed.quality.candidate.unreached, 18);
  assert.equal(failed.quality.candidate.failedIncludingUnreached, 23);
  assert.equal(judge(matched.map(r => ({ ...r, all: { tokens: 10, lowerBound: true } }))).tokens.status, 'inconclusive');
  const absent = researchGrade(null);
  assert.equal(Object.values(absent.controls).filter(v => v === 'unexercised').length, 12);
  const noReproductions = r => ({ ...r, reproduced: 0, committedCited: 0 });
  const noneDeployed = history.map(r => r.arm === 'deployed' ? noReproductions(r) : r);
  assert.equal(comparison('queue', 'codex', [...noneDeployed, ...matched]).rules.committedAndCited, true);
  assert.equal(comparison('queue', 'codex', [...noneDeployed, ...matched.map(noReproductions)]).rules.committedAndCited, false);
});
