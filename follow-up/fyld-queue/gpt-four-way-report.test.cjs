'use strict';
const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { createHash } = require('node:crypto');
const { differences, rateCost, report, verifyRow } = require('./gpt-four-way-report.cjs');
const rates = { uncachedInput: .1, cachedInput: .01, cacheWrite: .125, output: .5 };

test('report reconciles role categories, price and requests against the complete trial', () => {
  const tokens = { input: 100, cacheRead: 400, cacheCreation: 8, output: 3, total: 511 };
  const row = { tokens, requests: 2, usd: .0000165, roles: { worker: { tokens, requests: 2, usd: .0000165 } } };
  assert.equal(rateCost(tokens, rates), row.usd);
  verifyRow(row, rates);
  assert.throws(() => verifyRow({ ...row, usd: row.usd + .001 }, rates), /totals or fixed-rate/);
  assert.throws(() => verifyRow({ ...row, requests: 3 }, rates), /totals or fixed-rate/);
  assert.throws(() => verifyRow({ ...row, roles: { worker: { ...row.roles.worker, usd: 1 } } }, rates), /totals or fixed-rate/);
});

test('token deltas pair the same workload and repeat and preserve missing-meter status', () => {
  const trial = (arm, total, repeat, complete = true) => ({ workload: 'audit', arm, repeat, tokens: { total }, usd: total / 1e6, meterComplete: complete });
  const result = differences([trial('deployed', 100, 1), trial('candidate', 80, 1), trial('stock', 75, 2, false), trial('candidate', 90, 2)], row => row.repeat === 1);
  assert.deepEqual(result.map(p => [p.arm, p.repeat, p.delta, p.complete]), [['stock', 2, 15, false], ['deployed', 1, -20, true]]);
  assert.deepEqual(result.map(p => p.quality), ['quality evidence incomplete', 'graded, same roles']);
});

test('a retained deadline appears in cost and evidence coverage without scoring missing jobs', t => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'four-way-summary-'));
  t.after(() => fs.rmSync(dir, { recursive: true, force: true }));
  const put = (name, data) => fs.writeFileSync(path.join(dir, name), JSON.stringify(data));
  const tokens = { input: 100, cacheRead: 0, cacheCreation: 0, output: 0, total: 100 };
  const role = { tokens, requests: 1, turns: [], usd: rateCost(tokens, rates), seconds: 10 };
  const row = { run: 'deadline', stage: 'ordinary', workload: 'ordinary', kind: 'queue', arm: 'stock', repeat: 1,
    tokens, usd: role.usd, seconds: 10, requests: 1, completedTurns: 0, roles: { worker: role },
    receiptSha256: createHash('sha256').update('{}').digest('hex'), meterComplete: false };
  put('sample.json', {});
  put('ordinary.json', { rows: [row], blocks: [{ run: row.run, receipt: 'sample.json' }] });
  put('grades.json', { coding: { 'ordinary/deadline': { incomplete: true, reason: 'wall limit', handoffStyle: { worker: null } } }, research: {} });
  put('profiles.json', {});
  put('preflight.json', {});
  put('protocol.json', { usdPerMillionTokens: rates });
  const result = report(dir);
  assert.equal(result.spent, role.usd);
  assert.match(result.markdown, /Accepted deadlines with incomplete quality evidence/);
  assert.match(result.markdown, /\| ordinary \| stock \| 1 \| lower bound \| worker \| wall limit \|/);
  assert.match(result.markdown, /≥100 \| approx\. 1 \| ≥\$0\.00001/);
  assert.doesNotMatch(result.markdown, /\| 0\/3 \|/);
});
