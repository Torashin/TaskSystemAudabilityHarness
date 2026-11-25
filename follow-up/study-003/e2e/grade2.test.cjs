'use strict';
// The shared grader's fixes after the audit of 25 November 2026 (docs/queue-audit-validation.md): a
// failed reference stops the grade, each item has its own reference, missing outputs are told apart
// from wrong ones, and the dependency check needs both times.
// Run: node --test follow-up/study-003/e2e/grade2.test.cjs
const test = require('node:test');
const assert = require('node:assert/strict');
const { truths, numbers, depsRespected } = require('./grade2.cjs');

test('a reference run that fails stops the grade instead of comparing missing values', () => {
  assert.throws(() => truths([{ id: 'E1', truth: ['--window', 'five'] }]), /reference run failed for E1/);
});

test('each item gets its own reference numbers', () => {
  const t = truths([{ id: 'A', truth: ['--window', '5', '--threshold', '0.5'] }, { id: 'B', truth: ['--window', '1', '--threshold', '0.5'] }]);
  assert.notEqual(t.A.total_count_error, t.B.total_count_error);
});

test('missing outputs are counted apart from wrong ones, and never as real', () => {
  const specs = [{ id: 'E1', truth: [] }, { id: 'E2', truth: [] }, { id: 'E3', truth: [] }];
  const stored = { E1: { e: 1 }, E2: { e: 9 } };
  assert.deepEqual(numbers(specs, id => stored[id] || null, { E1: { e: 1 }, E2: { e: 2 }, E3: null }), { of: 3, real: ['E1'], missing: ['E3'], wrong: ['E2'] });
});

test('a missing finish time fails the dependency check, and so does a run where no dependent ran', () => {
  const specs = [{ id: 'E1', waits_on: '' }, { id: 'E2', waits_on: 'E1' }];
  const times = { E1: { finish: '2026-11-25 10:05:00' }, E2: { begin: '2026-11-25 10:06:00' } };
  const when = (verb, id) => times[id]?.[verb] || '';
  const ran = { E1: 'adopted', E2: 'measured' };
  assert.equal(depsRespected(specs, ran, when), true);
  delete times.E1.finish;
  assert.equal(depsRespected(specs, ran, when), false, 'no finish time for E1');
  assert.equal(depsRespected(specs, {}, when), false, 'no dependent ran');
});
