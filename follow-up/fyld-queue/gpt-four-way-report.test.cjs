'use strict';
const { test } = require('node:test');
const assert = require('node:assert/strict');
const { differences, rateCost, verifyRow } = require('./gpt-four-way-report.cjs');
const rates = { uncachedInput: .1, cachedInput: .01, cacheWrite: .125, output: .5 };

test('report reconciles role categories, price and requests against the complete trial', () => {
  const tokens = { input: 100, cacheRead: 400, cacheCreation: 8, output: 3, total: 511 };
  const row = { tokens, requests: 2, usd: .0000165, roles: { worker: { tokens, requests: 2 } } };
  assert.equal(rateCost(tokens, rates), row.usd);
  verifyRow(row, rates);
  assert.throws(() => verifyRow({ ...row, usd: row.usd + .001 }, rates), /totals or fixed-rate/);
  assert.throws(() => verifyRow({ ...row, requests: 3 }, rates), /totals or fixed-rate/);
});

test('token deltas pair the same workload and repeat and preserve missing-meter status', () => {
  const trial = (arm, total, repeat, complete = true) => ({ workload: 'audit', arm, repeat, tokens: { total }, usd: total / 1e6, meterComplete: complete });
  const result = differences([trial('deployed', 100, 1), trial('candidate', 80, 1), trial('stock', 75, 2, false), trial('candidate', 90, 2)]);
  assert.deepEqual(result.map(p => [p.arm, p.repeat, p.delta, p.complete]), [['stock', 2, 15, false], ['deployed', 1, -20, true]]);
});
