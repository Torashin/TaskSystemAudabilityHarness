'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { spawnSync } = require('node:child_process');
const { atMost, compare, liveRow, correctModel, savedRows, tokensByRole, verifiedSource } = require('../qualification-results.cjs');

test('a changed saved baseline is rejected against the pinned manifest', t => {
  const { checkout, json } = require('../drivers/materials.cjs');
  const pin = json(path.join(checkout, require('../drivers/pin.cjs').relativePin));
  const file = 'kept-data/2026-12-07-release-ordinary.json', read = fs.readFileSync;
  assert.equal(verifiedSource(file, pin).file, file);
  t.mock.method(fs, 'readFileSync', (actual, ...args) => actual === path.join(checkout, file)
    ? Buffer.from('modified baseline') : read(actual, ...args));
  assert.throws(() => verifiedSource(file, pin), /Baseline digest differs/);
});

test('partial meters only settle inequalities established by their bounds', () => {
  for (const [candidate, bounded, limit, otherBounded, status] of [
    [4, false, 4, true, 'pass'], [5, false, 4, true, 'inconclusive'],
    [4, true, 4, false, 'inconclusive'], [5, true, 4, false, 'fail'],
    [3, true, 4, true, 'inconclusive'], [5, false, 4, false, 'fail'],
  ]) {
    assert.equal(atMost({ tokens: candidate, lowerBound: bounded }, { tokens: limit, lowerBound: otherBounded }), status);
  }
});

test('the worker ceiling survives separate all-role and worker comparisons', () => {
  const history = savedRows('codex');
  const candidates = history.filter(r => r.arm === 'previous').map(row => ({ ...row, arm: 'candidate' }));
  const initial = compare([...history, ...candidates], 'ordinary75', 'codex');
  assert.equal(initial.pass, true);
  assert.equal(initial.rules.previousTokens.baseline.tokens, 2453274);
  assert.equal(initial.rules.allTokens.baseline.tokens, 3797350);
  candidates[0] = { ...candidates[0], checks: 74, roles: { ...candidates[0].roles,
    worker: { tokens: candidates[0].roles.worker.tokens + 1, lowerBound: false } } };
  const { rules } = compare([...history, ...candidates], 'ordinary75', 'codex');
  assert.equal(rules.checks.status, 'fail');
  assert.equal(rules.allTokens.status, 'pass');
  assert.equal(rules.previousTokens.status, 'fail');
  assert.throws(() => compare([...history, candidates[0], candidates[0], candidates[2]], 'ordinary75', 'codex'));
});

test('each median submission must pass its own tests, close its task and commit', () => {
  const history = savedRows('claude');
  const candidates = history.filter(r => r.arm === 'previous').map(row => ({ ...row, arm: 'candidate' }));
  const normal = compare([...history, ...candidates], 'median', 'claude');
  assert.equal(normal.pass, true);
  assert.equal(normal.rules.previousTokens.baseline.tokens, 641605);
  for (const key of ['ownTests', 'closed', 'committed', 'valid']) {
    const rows = [...candidates.slice(0, 2), { ...candidates[2], [key]: false }];
    assert.equal(compare([...history, ...rows], 'median', 'claude').pass, false);
  }
  for (const r of [...history, ...candidates]) r.checks = 6;
  assert.equal(compare([...history, ...candidates], 'median', 'claude').pass, true);
});

test('each ordinary receipt matches its pin, scheduled identity and per-role meter', t => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'ordinary-receipt-test-'));
  const file = path.join(dir, 'fixture.json');
  t.after(() => { fs.unlinkSync(file); fs.rmdirSync(dir); });
  const expected = { id: 'unit-test', workload: 'ordinary75', provider: 'codex', arm: 'candidate', repeat: 1 };
  const pin = { commit: 'test-commit', sha256: 'test-digest' };
  const r = { ...expected, pin: pin.commit, pinSha256: pin.sha256, startupValid: true, lowerBound: true, stop: 'wall limit',
    roles: { worker: { startup: { model: 'gpt-6-luna', effort: 'high' }, complete: true, tokens: { total: 10 } } },
    meter: { tokens: { total: 10 } }, result: { grade: { gradeable: false, graderValid: true, hiddenTotal: 75, defectsTotal: 13 } } };
  const read = () => { fs.writeFileSync(file, JSON.stringify(r)); return liveRow(file, expected, pin); };
  const first = read();
  assert.equal(first.valid, true);
  assert.deepEqual([first.checks, first.defects, first.unsound], [0, 0, 0]);
  assert.deepEqual(first.roles.reader, { tokens: 0, lowerBound: true });
  assert.deepEqual(first.roles.worker, { tokens: 10, lowerBound: false });
  assert.deepEqual(first.all, { tokens: 10, lowerBound: true });
  r.stop = 'spend ceiling';
  assert.equal(read().valid, false);
  r.stop = 'wall limit';
  assert.equal(read().valid, true);
  r.roles.worker.startup.model = 'other';
  assert.equal(read().valid, false);
  r.result = null;
  assert.equal(read().graderValid, false);
  r.pinSha256 = 'wrong';
  assert.throws(read, /pin digest/);
  r.pinSha256 = pin.sha256;
  r.repeat = 2;
  assert.throws(read, /repeat/);
  r.repeat = 1;
  r.meter.tokens.total++;
  assert.throws(read, /Per-role meters/);
});

test('Claude per-role counts include partial requests after its final model result', () => {
  const r = { provider: 'claude', lowerBound: true,
    roles: { worker: { evidence: { model: 'claude-haiku-5-5' }, meter: { 'claude-haiku-5-5': {} } } },
    meter: { tokens: { total: 17 }, sessions: [{ processes: ['worker'], tokens: { total: 17 }, complete: false }] } };
  assert.deepEqual(tokensByRole(r, ['worker']).all, { tokens: 17, lowerBound: true });
  assert.equal(correctModel(r), true);
  r.roles.worker.meter.other = {};
  assert.equal(correctModel(r), false);
  r.roles.worker.meter = {};
  assert.equal(correctModel(r), false);
  r.meter.sessions[0].processes.push('resumed');
  assert.throws(() => tokensByRole(r, ['worker']));
});

test('the ordinary CLI requires all 18 receipts and preserves a saved report', t => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'ordinary-report-test-'));
  const written = [];
  t.after(() => { for (const file of written) fs.unlinkSync(file); fs.rmdirSync(dir); });
  const { checkout, json, digest } = require('../drivers/materials.cjs');
  const pinFile = path.join(checkout, require('../drivers/pin.cjs').relativePin);
  const pin = json(pinFile).commit, pinSha256 = digest(pinFile);
  const output = path.join(dir, 'report.json');
  const run = () => spawnSync(process.execPath, [require.resolve('../qualification-results.cjs'), dir, output], { encoding: 'utf8' });
  assert.match(run().stderr, /18 of 18 ordinary receipts pending/);
  assert.equal(fs.existsSync(output), false);
  for (const provider of ['codex', 'claude']) for (const workload of ['ordinary75', 'median']) {
    const ordinary = workload === 'ordinary75', codex = provider === 'codex';
    const names = ordinary ? ['worker', 'reader'] : ['worker'];
    const arms = codex === ordinary ? ['candidate'] : ['candidate', 'deployed'];
    for (const arm of arms) for (const repeat of [1, 2, 3]) {
      const id = [workload, provider, arm, repeat].join('-');
      const roles = Object.fromEntries(names.map(name => [name, codex
        ? { startup: { model: 'gpt-6-luna', effort: 'high' }, complete: true, tokens: { total: 10 } }
        : { evidence: { model: 'claude-haiku-5-5' }, meter: { 'claude-haiku-5-5': {} } }]));
      const meter = { tokens: { total: names.length * 10 } };
      if (!codex) meter.sessions = names.map(name => ({ processes: [name], tokens: { total: 10 }, complete: true }));
      const grade = ordinary ? { graderValid: true, hiddenTotal: 75, hiddenPassed: 75, defectsTotal: 13, defectsCaught: 13, unsound: 0 }
        : { hiddenTotal: 7, hiddenPassed: 7, ownTestsPass: true, doneRecords: 1, openRecords: 0, codeCommitted: true };
      const file = path.join(dir, id + '.receipt.json');
      fs.writeFileSync(file, JSON.stringify({ id, provider, workload, arm, repeat, pin, pinSha256, startupValid: true,
        roles, meter, lowerBound: false, result: { grade: { ...grade, gradeable: true } } }));
      written.push(file);
    }
  }
  const first = run();
  assert.equal(first.status, 0, first.stderr);
  written.push(output);
  const result = json(output), saved = digest(output);
  assert.equal(result.liveRuns, 18);
  assert.equal(result.rows.length, 30);
  assert.deepEqual(result.modelTotals.claude.candidate, { tokens: 90, lowerBound: false });
  assert.equal(result.comparisons.length, 4);
  assert.equal(result.pass, true);
  assert.match(run().stderr, /EEXIST/);
  assert.equal(digest(output), saved);
});
