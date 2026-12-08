'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const os = require('node:os');
const { createHash } = require('node:crypto');
const { schedule, checkLogin, completed, acknowledgements } = require('../subscription.cjs');

test('the 53-run repair schedule starts with each candidate and reuses only the saved deployed controls', () => {
  const groups = ['ordinary', 'public', 'queue', 'handoff'].map(schedule);
  assert.deepEqual(groups.map(g => g.length), [16, 19, 9, 9]);
  const rows = groups.flat();
  assert.equal(new Set(rows.map(row => row.id)).size, 53);
  assert.equal(rows.filter(row => row.provider === 'codex').length, 25);
  assert(rows.every(row => row.total === 40.86 && row.codex === 8.66));
  assert.deepEqual(groups[0].slice(0, 2).map(row => row.id), ['ordinary75-claude-candidate-1', 'ordinary75-codex-candidate-1']);
  assert.deepEqual(groups[0].filter(r => r.provider === 'claude' && r.workload === 'ordinary75').map(row => row.id), [
    'ordinary75-claude-candidate-1', 'ordinary75-claude-candidate-2', 'ordinary75-claude-deployed-3', 'ordinary75-claude-candidate-3',
  ]);
  assert.deepEqual(groups[1].filter(r => r.provider === 'codex').map(r => r.repeat), [1, 2, 3, 4, 5, 6, 7]);
  assert.deepEqual(groups[1].filter(r => r.provider === 'claude').map(r => r.arm),
    ['deployed', 'candidate', 'candidate', 'deployed', 'deployed', 'candidate', 'candidate', 'deployed', 'deployed', 'candidate', 'candidate', 'deployed']);
  assert.throws(() => schedule('all'), /Usage:/);
});

test('only subscription sign-in is accepted and auth diagnostics stay out of errors', () => {
  const codex = stderr => ({ status: 0, stdout: '', stderr });
  const account = { loggedIn: true, authMethod: 'claude.ai', apiProvider: 'firstParty', subscriptionType: 'team' };
  const claude = changes => ({ status: 0, stdout: JSON.stringify({ ...account, ...changes }) });
  checkLogin('codex', codex('Logged in using ChatGPT\n'));
  checkLogin('claude', claude({}));
  assert.throws(() => checkLogin('codex', codex('Logged in using an API key (example)')), /needs ChatGPT sign-in/);
  assert.throws(() => checkLogin('codex', { status: 1 }), /login status failed/);
  assert.throws(() => checkLogin('claude', { status: 0, stdout: 'invalid' }), /Unreadable/);
  for (const change of [{ loggedIn: false }, { loggedIn: 'false' }, { apiProvider: 'bedrock' }, { subscriptionType: null }, { authMethod: 'api_key' }]) {
    assert.throws(() => checkLogin('claude', claude(change)), /needs first-party/);
  }
});

test('resume uses only finished attempts from the same model and pin, including cutoffs', t => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'subscription-receipt-'));
  t.after(() => fs.rmSync(dir, { recursive: true, force: true }));
  const jobs = schedule('ordinary'), luna = jobs[1], haiku = jobs[0];
  const read = () => completed(dir, jobs, 'pin', 'hash');
  const save = (name, data) => fs.writeFileSync(path.join(dir, name), JSON.stringify(data));
  assert.deepEqual(read(), []);
  save('trial.lock', true);
  assert.throws(read, /holds the lock/);
  fs.unlinkSync(path.join(dir, 'trial.lock'));
  save(luna.id + '.attempt.json', luna);
  assert.throws(read, /Unfinished attempt/);
  const receipt = { ...luna, pin: 'pin', pinSha256: 'hash', startupValid: true, lowerBound: true, stop: 'wall limit',
    roles: { worker: { startup: { valid: true, model: 'gpt-6-luna', effort: 'high' } } } };
  const lunaFile = luna.id + '.receipt.json';
  for (const change of [{ pinSha256: 'other' }, { repeat: 3 }, { pin: 'old' }]) {
    save(lunaFile, { ...receipt, ...change }); assert.throws(read, /identity or pin/);
  }
  for (const change of [{ error: 'quota' }, { cleanupError: true }, { roles: {} }, { startupValid: false }]) {
    save(lunaFile, { ...receipt, ...change }); assert.throws(read, /Inspect/);
  }
  save(lunaFile, { ...receipt, roles: { worker: { startup: { valid: true, model: 'other', effort: 'high' } } } });
  assert.throws(read, /unexpected model/);
  save(lunaFile, receipt);
  assert.deepEqual(read(), [luna]);
  const worker = { startup: true, evidence: { model: 'claude-haiku-5-5' }, meter: { 'claude-haiku-5-5': {} } };
  const native = { ...receipt, ...haiku, roles: { worker } }, haikuFile = haiku.id + '.receipt.json';
  save(haikuFile, native);
  assert.throws(read, /Missing attempt/);
  save(haiku.id + '.attempt.json', haiku);
  assert.deepEqual(read(), [haiku, luna]);
  worker.meter.other = {};
  save(haikuFile, native);
  assert.throws(read, /unexpected model/);
  delete worker.meter.other;
  save(haikuFile, native);
  const third = jobs.find(r => r.provider === 'codex' && r.workload === 'ordinary75' && r.repeat === 3);
  save(third.id + '.receipt.json', { ...receipt, ...third });
  save(third.id + '.attempt.json', third);
  assert.throws(read, /Next scheduled run/);
});

test('review acknowledgements bind to exact receipt bytes and never clear a conflicting identity or cleanup', t => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'reviewed-trial-'));
  t.after(() => fs.rmSync(dir, { recursive: true, force: true }));
  const jobs = schedule('ordinary'), req = jobs[1], file = path.join(dir, req.id + '.receipt.json');
  fs.writeFileSync(path.join(dir, req.id + '.attempt.json'), JSON.stringify(req));
  const worker = { startup: { valid: true, model: 'gpt-6-luna', effort: 'high' } };
  const row = { ...req, pin: 'pin', pinSha256: 'hash', roles: { worker }, lowerBound: true, startupValid: true };
  function save(changes) {
    const bytes = JSON.stringify({ ...row, ...changes });
    fs.writeFileSync(file, bytes);
    return createHash('sha256').update(bytes).digest('hex');
  }
  const read = (...acks) => completed(dir, jobs, 'pin', 'hash', acks);
  for (const change of [{ stop: 'spend ceiling' }, { stop: 'spend limit' }, { stop: 'auth failed' }, { stop: 'worker timeout' }, { stop: 'unexpected' },
    { stop: null }, { roles: {}, error: 'could not start' }, { roles: { worker: { startup: { valid: false } } } }]) {
    const hash = save(change);
    assert.throws(() => read(), new RegExp('--ack ' + hash));
    assert.deepEqual(read(hash), [req]);
  }
  const previous = save({ error: 'failed' });
  save({ error: 'different failure' });
  assert.throws(() => read(previous), /Inspect/);
  for (const change of [{ stop: 'wall limit' }, { roles: { worker: { ...worker, interrupted: true } } }]) {
    const unnecessary = save(change);
    assert.deepEqual(read(), [req]);
    assert.throws(() => read(unnecessary), /did not match/);
  }
  for (const [change, message] of [[{ pin: 'wrong' }, /pin mismatch/], [{ id: 'other' }, /identity/],
    [{ cleanupError: 'unfinished' }, /unresolved trial cleanup/],
    [{ roles: { worker: { startup: { model: 'other' } } } }, /unexpected model/]]) {
    const hash = save(change);
    assert.throws(() => read(hash), message);
  }
  fs.unlinkSync(file);
  assert.throws(() => read(previous), /Unfinished attempt/);
  assert.deepEqual([...acknowledgements(['--ack', previous.toUpperCase(), '--ack', previous])], [previous]);
  for (const invalid of [['--ack'], ['--ack', 'short'], ['--force', previous]]) assert.throws(() => acknowledgements(invalid), /Usage:/);
});

test('a role with no reported Haiku usage needs review, while a reported fallback is a hard stop', t => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'claude-receipt-'));
  t.after(() => fs.rmSync(dir, { recursive: true, force: true }));
  const [req] = schedule('handoff').filter(r => r.provider === 'claude');
  const worker = { startup: true, evidence: { model: 'claude-haiku-5-5' }, meter: null };
  const row = { ...req, pin: 'pin', pinSha256: 'hash', startupValid: true, roles: { worker }, lowerBound: true, stop: 'wall limit' };
  const file = path.join(dir, req.id + '.receipt.json');
  fs.writeFileSync(path.join(dir, req.id + '.attempt.json'), JSON.stringify(req));
  const read = (...acks) => completed(dir, [req], 'pin', 'hash', acks);
  fs.writeFileSync(file, JSON.stringify(row));
  assert.throws(() => read(), /--ack/);
  assert.deepEqual(read(createHash('sha256').update(fs.readFileSync(file)).digest('hex')), [req]);
  worker.meter = { fallback: {} };
  fs.writeFileSync(file, JSON.stringify(row));
  assert.throws(() => read(createHash('sha256').update(fs.readFileSync(file)).digest('hex')), /unexpected model/);
});
