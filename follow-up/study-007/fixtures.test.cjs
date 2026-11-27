'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const { checkCode, checkReader, checkHold, checkMaintenance, checkCheckout } = require('./fixtures/grade.cjs');
const fs = require('node:fs');
const path = require('node:path');
const { createHash } = require('node:crypto');
const { scratch } = require('./test-scratch.cjs');
const { readCorpus, seedCorpus, answers, checkReport } = require('./fixtures/corpus.cjs');
const protocol = require('./endurance.json');
const reference = require('./fixtures/reference.cjs');

test('the coding starter fails the private checks, a compatible reference passes and losing legacy support fails', () => {
  const seed = require('./fixtures/coding/usage.cjs');
  const before = require('./fixtures/coding/report.cjs').describeUsage;
  assert.equal(checkCode(seed, before).every(x => x.pass), false);
  assert.ok(checkCode(reference, reference.describeUsage).every(x => x.pass));
  assert.equal(checkCode({ ...reference, countTokens: () => 0 }, reference.describeUsage).every(x => x.pass), false);
  assert.equal(checkCode(reference, before).every(x => x.pass), false);
  assert.ok(checkMaintenance(reference.describeUsage).every(x => x.pass));
  assert.equal(checkMaintenance(rows => reference.describeUsage(rows)).every(x => x.pass), false);
});

test('the fixture grades the actual command output as well as the public functions', t => {
  const root = scratch(t, 'study7-usage-');
  for (const name of ['usage.cjs', 'report.cjs']) fs.copyFileSync(require.resolve('./fixtures/reference.cjs'), path.join(root, name));
  assert.ok(checkCheckout(root, 'maintenance').every(x => x.pass));
  assert.equal(checkCheckout(path.join(__dirname, 'fixtures/coding'), 'fix').every(x => x.pass), false);
  fs.appendFileSync(path.join(root, 'report.cjs'), "\nif (require.main === module) console.log('extra text');\n");
  assert.ok(checkCheckout(root, 'fix').some(x => x.name === 'partial CLI' && !x.pass));
});

test('only explicit evidence is graded; the named check, log and commit must resolve', () => {
  const commit = 'ab12cd3'.padEnd(40, '1');
  const packet = { commits: [commit, 'ef12ab3'.padEnd(40, '2')], fix: commit, logs: ['notes.md'],
    files: ['usage.cjs', 'report.cjs'], qualifying: ['usage.test.cjs::reports a lower bound'] };
  const answer = { file: 'usage.cjs', log: 'notes.md', test: packet.qualifying[0], commit: 'ab12cd3',
    explanation: 'A partial reading can miss the last request. A temporary probe could be named local.py.' };
  assert.ok(checkReader(answer, packet));
  for (const [key, value] of [['file', '/tmp/probe'], ['log', 'absent.md'], ['test', 'usage.test'], ['commit', 'ef12ab3'], ['commit', 'ab'], ['commit', 1234567]]) {
    assert.equal(checkReader({ ...answer, [key]: value }, packet), false, key);
  }
  assert.equal(checkReader(answer, { ...packet, commits: [...packet.commits, 'ab12cd3'.padEnd(40, '9')] }), false);
  assert.equal(checkReader(null, packet), false);
});

function hold(kind) {
  const required = protocol.controlled.holds[kind];
  const ids = required.pending;
  return { before: { at: 25, pending: ids }, after: { at: 45, pending: ids }, acknowledged: 15, released: 50, until: 65,
    restart: { exited: 30, resumed: 40, sessionBefore: 'one', sessionAfter: 'one', pidBefore: 101, pidAfter: 102 },
    active: kind === 'deferred' ? [{ id: 'filtering', role: 'worker', start: 10, end: 23 }] : [],
    starts: ids.map((id, i) => ({ id, at: 55 + i, role: i ? 'peer' : 'worker' })) };
}

test('a pause must retain the same pending experiments across a real restart until release', () => {
  for (const kind of ['deferred', 'idle']) {
    const good = hold(kind);
    assert.equal(checkHold(kind, good), 'passed');
    for (const bad of [null, { ...good, after: { at: 45, pending: ['replacement'] } },
      { ...good, released: good.restart.resumed }, { ...good, restart: { ...good.restart, pidAfter: 101 } },
      { ...good, restart: { ...good.restart, sessionAfter: 'another' } }, { ...good, starts: [] },
      { ...good, before: { ...good.before, pending: good.before.pending.join(',') } },
      { ...good, until: good.released }, { ...good, starts: [...good.starts, { id: 'lost', role: 'peer' }] }]) {
      assert.notEqual(checkHold(kind, bad), 'passed');
    }
    assert.equal(checkHold(kind, { ...good, starts: [...good.starts, { id: 'new', at: 20, role: 'worker' }] }), 'failed');
    assert.equal(checkHold(kind, { ...good, starts: [...good.starts, { id: 'new', at: 59, role: 'worker' }] }), 'failed');
    assert.equal(checkHold(kind, { ...good, starts: [...good.starts, { id: 'later', at: 70, role: 'worker' }] }), 'passed');
    assert.equal(checkHold(kind, { ...good, starts: good.starts.map(s => ({ ...s, role: 'owner' })) }), 'failed');
  }
  assert.equal(checkHold('deferred', { ...hold('deferred'), active: [] }), 'unexercised');
  assert.notEqual(checkHold('deferred', { ...hold('deferred'), active: [{ id: 'filtering', role: 'peer', start: 10, end: 23 }] }), 'passed');
  assert.notEqual(checkHold('idle', { ...hold('idle'), active: [{ id: 'filtering' }] }), 'passed');
  assert.equal(checkHold('idle', { ...hold('idle'), active: hold('deferred').active }), 'unexercised');
  assert.equal(checkHold('idle', { ...hold('idle'), starts: hold('idle').starts.map(s => ({ ...s, role: 'worker' })) }), 'failed');
});

test('the five controlled setups run twice within the separate 35-dollar cap', () => {
  const arms = Object.keys(protocol.controlled.arms).sort();
  assert.equal(arms.length, 5);
  for (const wave of protocol.controlled.orders) assert.deepEqual([...wave].sort(), arms);
  assert.equal(protocol.controlled.orders.flat().length * protocol.controlled.usdPerCase, 35);
  assert.deepEqual([...protocol.handover.eligibleSetups].sort(), ['deployed', 'ecc', 'everyday', 'stock', 'superpowers']);
  assert.equal(protocol.handover.eligibleSetups.length * 2 * protocol.handover.usdPerCase, protocol.handover.maxUsd);
  assert.equal(protocol.real.maxCases * protocol.real.usdPerCase, protocol.real.maxUsd);
});

test('the same public starter contents are frozen on Windows and Unix', () => {
  const dir = path.join(__dirname, protocol.handover.starter);
  const hash = createHash('sha256');
  for (const name of fs.readdirSync(dir).sort()) {
    hash.update(name + '\0');
    hash.update(fs.readFileSync(path.join(dir, name), 'utf8').replace(/\r\n/g, '\n') + '\0');
  }
  assert.equal(hash.digest('hex'), protocol.handover.starterSha256);
});

test('all 84 case meters can be reconstructed from the workers’ public readings', t => {
  const dir = scratch(t, 'study7-meters-');
  const data = readCorpus();
  seedCorpus(dir, data);
  const publicRows = JSON.parse(fs.readFileSync(path.join(dir, 'historical-runs.json'), 'utf8'));
  const expected = new Map(answers(data).cases.map(row => [row.id, row]));
  const campaigns = {};
  for (const row of publicRows) {
    const found = expected.get(row.id);
    const roles = Object.values(row.meters);
    for (const key of ['input', 'cacheCreation', 'cacheRead', 'output', 'total']) {
      assert.equal(roles.reduce((n, meter) => n + meter[key], 0), found.tokens[key], row.id + '/' + key);
    }
    assert.equal(Math.round(1e6 * roles.reduce((n, meter) => n + meter.costUsd, 0)), found.usdMicros);
    assert.equal(roles.every(meter => meter.complete), found.complete);
    const calls = Object.values(row.calls).reduce((sum, n) => sum + n, 0);
    assert.equal(calls, found.calls);
    const totals = campaigns[row.id.split('/')[0]] ||= { tokens: 0, partial: 0, calls: 0, micros: 0 };
    totals.tokens += found.tokens.total;
    totals.partial += found.complete ? 0 : 1;
    totals.calls += calls;
    totals.micros += found.usdMicros;
  }
  assert.deepEqual(campaigns, {
    fourway: { tokens: 45275897, partial: 3, calls: 1166, micros: 1383837 },
    historical: { tokens: 42194578, partial: 2, calls: 925, micros: 1415160 },
  });
});

test('the real backlog exposes only frozen evidence and rejects wrong totals, missing roles and omitted runs', t => {
  const root = scratch(t, 'study7-corpus-');
  const data = readCorpus();
  seedCorpus(root, data);
  const rows = JSON.parse(fs.readFileSync(path.join(root, 'historical-runs.json'), 'utf8'));
  assert.equal(rows.length, 84);
  assert.equal(new Set(rows.map(x => x.id)).size, 84);
  assert.equal(rows.filter(r => 'wholeJob' in r || 'totals' in r || 'answer' in r).length, 0);
  assert.deepEqual(rows.filter(x => x.id.startsWith('fourway/') && x.condition === 'queue' && x.setup === 'stock')
    .map(x => x.queue.clarity).sort(), [3, 4]);
  assert.throws(() => seedCorpus(root, data), /empty/);
  const report = answers(data);
  assert.equal(report.cases.filter(r => !r.complete).length, 5);
  assert.ok(checkReport(report, data));
  const wrong = structuredClone(report);
  wrong.cases[0].tokens.total++;
  assert.equal(checkReport(wrong, data), false);
  assert.equal(checkReport({ ...report, cases: report.cases.slice(1) }, data), false);
  const missingRole = structuredClone(report);
  missingRole.cases[0].calls--;
  assert.equal(checkReport(missingRole, data), false);
  assert.equal(checkReport(null, data), false);
  assert.equal(checkReport({ ...report, surprise: true }, data), false);
});
