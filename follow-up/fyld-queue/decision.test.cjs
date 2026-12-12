'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { ARMS, assignment, charge, estimateUsd, spent, summary, trialClass } = require('./decision.cjs');
const lines = require('./decision-lines.cjs');

test('each assignment arm adds one line to the arm before it', () => {
  for (const [kind, ladder] of [['minute', ['base', 'claim', 'close', 'commit']],
    ['queue', ['candidate', 'candidate-claim', 'candidate-close', 'candidate-commit', 'candidate-plan']]]) {
    for (let i = 1; i < ladder.length; i++) {
      const before = ARMS[kind][ladder[i - 1]].add, now = ARMS[kind][ladder[i]].add;
      assert.deepEqual(now.slice(0, -1), before);
      assert.equal(assignment(kind, now), assignment(kind, before) + lines[kind][now.at(-1)]);
    }
    assert.equal(assignment(kind, ARMS[kind].superpowers.add), '');
  }
});

test('a complete meter charges the native dollars and an incomplete one charges the fitted lower bound', () => {
  const tokens = { input: 30, cacheCreation: 100000, cacheRead: 1000000, output: 10000, total: 1110030 };
  assert.equal(charge({ meterComplete: true, usd: 0.04, tokens }), 0.04);
  assert.ok(Math.abs(estimateUsd(tokens) - 0.030671) < 1e-6);
  assert.equal(charge({ meterComplete: false, usd: null, tokens }), estimateUsd(tokens));
  assert.equal(charge({ meterComplete: false, usd: 0.05, tokens }), 0.05);
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'fyld-decision-test-'));
  try {
    fs.writeFileSync(path.join(dir, 'a.json'), JSON.stringify({ rows: [{ meterComplete: true, usd: 0.04, tokens }] }));
    fs.writeFileSync(path.join(dir, 'b.json'), JSON.stringify({ rows: [{ meterComplete: true, usd: 0.01, tokens }, { meterComplete: false, usd: null, tokens }] }));
    assert.ok(Math.abs(spent(dir) - (0.05 + estimateUsd(tokens))) < 1e-9);
    assert.equal(spent(path.join(dir, 'missing')), 0);
  } finally { fs.rmSync(dir, { recursive: true, force: true }); }
});

test('a stage row counts requests and finished turns per role and needs every startup valid', () => {
  const role = (valid, calls, results) => ({ setup: 'candidate', revision: 'abc', startup: { valid }, observed: { modelCalls: calls },
    messages: [{}, {}], results, interrupted: false });
  const ok = { subtype: 'success', error: false }, bad = { subtype: 'error_during_execution', error: true };
  const result = { run: 'r1', status: 'completed', stopReason: null, elapsedSeconds: 12, startedAt: 'now',
    usage: { tokens: { total: 5 }, complete: true, costUsd: 0.01, incompleteSessions: [] },
    sessions: { worker: role(true, 20, [ok, ok]), reader: role(true, 5, [ok, bad]) } };
  const row = summary('s', 'queue', 'candidate', 1, result, { hidden: { passed: 75, total: 75 } });
  assert.deepEqual([row.requests, row.completedTurns, row.messages, row.startupValid, row.meterComplete], [25, 3, 4, true, true]);
  assert.equal(row.hidden.passed, 75);
  result.sessions.reader = role(false, 5, [ok]);
  assert.equal(summary('s', 'queue', 'candidate', 1, result, {}).startupValid, false);
  assert.equal(summary('s', 'queue', 'candidate', 1, { usage: null, sessions: {} }, {}).startupValid, false);
});

test('the hybrid assignment precedes only the first message of a new worker, owner or peer chat', () => {
  const sent = [];
  class Fake {
    constructor() { this.batch = { blocked: null }; }
    start(role) { return { name: role, onEvent() {} }; }
    send(session, text) { sent.push([session.name, text]); }
    stopAll(reason) { this.stopped = reason; }
  }
  const day = { serviceStop: event => event.limit ? 'Claude account limit' : null };
  const s = new (trialClass(Fake, day, 'ASSIGN'))();
  const worker = s.start('worker'), reader = s.start('reader'), resumed = s.start('resumedIdle', { resume: 'id' });
  s.send(worker, 'plan', 'a'); s.send(worker, 'go', 'b'); s.send(reader, 'read', 'c'); s.send(resumed, 'status', 'd');
  assert.deepEqual(sent, [['worker', 'ASSIGN\n\nplan'], ['worker', 'go'], ['reader', 'read'], ['resumedIdle', 'status']]);
  worker.onEvent({ limit: true });
  assert.equal(s.batch.blocked, 'Claude account limit');
  const plain = new (trialClass(Fake, day))();
  plain.send(plain.start('worker'), 'plan');
  assert.deepEqual(sent.at(-1), ['worker', 'plan']);
});

test('the research assignment stays compact and names the staged commands', () => {
  const text = lines.research('C:/x/fyld/task-system/task.js');
  assert.ok(Buffer.byteLength(text) < 1300, String(Buffer.byteLength(text)));
  for (const word of ['queue pause', 'queue release', 'queue rank', 'queue skip', 'queue status', 'begin --from', 'finish --item', 'queue lane', 'queue leave']) {
    assert.ok(text.includes(word), word);
  }
});
