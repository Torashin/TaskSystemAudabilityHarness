'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const { schedule, selection, headroom, checkOrder, checkHistory, save, budget, board } = require('../drivers/run.cjs');
const { matchesStartup } = require('../drivers/claude.cjs');

test('a cancellation on a taken item blocks a new paid start', () => {
  const fs = require('node:fs'), path = require('node:path');
  const root = fs.mkdtempSync(path.join(require('node:os').tmpdir(), 'qualification-claim-'));
  fs.mkdirSync(path.join(root, 'queue'));
  const file = path.join(root, 'queue/r3-public.md');
  fs.writeFileSync(file, '---\nstatus: taken\ncancelled: owner asked to stop\n---\n');
  assert.throws(() => board('public', root), /cancelled/);
  fs.writeFileSync(file, '---\nstatus: taken\nsession: other\n---\n');
  assert.throws(() => board('public', root), /open task and claim/);
});

test('later runs cannot raise either recorded campaign limit', () => {
  const dir = require('node:fs').mkdtempSync(require('node:path').join(require('node:os').tmpdir(), 'qualification-budget-'));
  const req = { total: 10, codex: .57 };
  budget(dir, req);
  assert.doesNotThrow(() => budget(dir, req));
  assert.throws(() => budget(dir, { ...req, total: 11 }), /recorded campaign budget/);
  assert.throws(() => budget(dir, { ...req, codex: 1 }), /recorded campaign budget/);
});

test('a durable trial start and every retained receipt across groups must match scratch before another launch', t => {
  const fs = require('node:fs'), path = require('node:path'), os = require('node:os');
  const { relativePin } = require('../drivers/pin.cjs'), { digest } = require('../drivers/materials.cjs');
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'trial-history-'));
  t.after(() => fs.rmSync(root, { recursive: true, force: true }));
  const pin = { commit: 'a'.repeat(40) }, base = path.join(root, 'scratch', 'unified-' + pin.commit);
  const dir = 'unified-' + pin.commit.slice(0, 12) + '-receipts', archive = path.join(root, 'kept-data', dir);
  fs.mkdirSync(archive, { recursive: true }); fs.mkdirSync(base, { recursive: true });
  const pinFile = path.join(root, relativePin), manifest = path.join(root, 'kept-data/MANIFEST.md');
  fs.writeFileSync(pinFile, JSON.stringify(pin)); fs.writeFileSync(manifest, '');
  const req = schedule('public')[0], name = req.id + '.receipt.json';
  const attempt = path.join(base, req.id + '.attempt.json'), receipt = path.join(base, name), kept = path.join(archive, name);
  const check = () => checkHistory(base, pin, root);
  assert.doesNotThrow(check);
  save(attempt, req, root);
  const attemptBytes = fs.readFileSync(attempt);
  fs.unlinkSync(attempt);
  assert.throws(check, /Reconcile the missing or changed trial start/);
  assert.throws(() => save(attempt, req, root), /EEXIST/);
  fs.writeFileSync(attempt, attemptBytes);
  const data = { ...req, pin: pin.commit, pinSha256: digest(pinFile) };
  save(receipt, data, root);
  assert.doesNotThrow(check);
  fs.copyFileSync(receipt, kept);
  const citation = '- [' + dir + '/' + name + '](' + dir + '/' + name + ') `' + digest(kept) + '` from original command\n';
  fs.writeFileSync(manifest, citation);
  assert.doesNotThrow(check);
  fs.writeFileSync(attempt, JSON.stringify({ ...req, repeat: 3 }));
  assert.throws(check, /Reconcile the missing or changed trial start/);
  fs.writeFileSync(attempt, attemptBytes);
  for (const [updates, error] of [[{ pin: 'wrong' }, /pin mismatch/], [{ id: 'other' }, /identity mismatch/], [{ extra: true }, /scratch bytes/]]) {
    fs.writeFileSync(receipt, JSON.stringify({ ...data, ...updates }));
    assert.throws(check, error);
  }
  fs.copyFileSync(kept, receipt); fs.unlinkSync(kept);
  assert.throws(check, /retained receipt/);
  fs.copyFileSync(receipt, kept); fs.writeFileSync(manifest, '');
  assert.throws(check, /manifest/);
  fs.writeFileSync(manifest, citation); fs.unlinkSync(receipt);
  assert.throws(check, /missing or changed trial start or receipt/);
  fs.unlinkSync(attempt);
  assert.throws(check, /missing or changed trial start or receipt/);
});

test('a missing instruction file or failed startup hook invalidates a Claude comparison', () => {
  const protocol = { model: 'test', version: 'test' }, start = { ...protocol, permissionMode: 'auto', mcp: [], tools: ['PowerShell'],
    hasTranscript: true, hasInstructionFile: true, hasTaskCli: true, mergedHarnessSkill: true,
    hooks: [{ event: 'SessionStart', outcome: 'success', exit: 0 }] };
  assert.equal(matchesStartup(start, true, protocol, []), true);
  for (const field of ['hasTranscript', 'hasInstructionFile', 'hasTaskCli', 'mergedHarnessSkill']) {
    assert.equal(matchesStartup({ ...start, [field]: false }, true, protocol, []), false);
  }
  assert.equal(matchesStartup({ ...start, hooks: [] }, true, protocol, []), false);
  assert.equal(matchesStartup({ ...start, hooks: [{ event: 'SessionStart', outcome: 'failed', exit: 1 }] }, true, protocol, []), false);
});

test('the repaired schedule accepts exactly 25 new Luna runs and 28 new Haiku runs', () => {
  for (const [provider, expected] of [['codex', 25], ['claude', 28]]) {
    let runs = 0;
    for (const workload of ['public', 'research', 'handoff', 'ordinary75', 'median']) {
      for (const arm of ['candidate', 'deployed']) for (let repeat = 1; repeat <= (workload === 'public' ? 8 : 3); repeat++) {
        try { selection([workload, provider, arm, String(repeat), '10', '.57']); runs++; }
        catch (error) { assert.match(error.message, /outside the repaired qualification schedule/); }
      }
    }
    assert.equal(runs, expected);
  }
});

test('each comparison follows alternating rounds and counts incomplete attempts toward both caps', () => {
  const pick = (arm, repeat) => selection(['handoff', 'codex', arm, String(repeat), '4', '1']);
  const first = pick('deployed', 1), second = pick('candidate', 1), third = pick('candidate', 2);
  const rows = [{ ...first, lowerBound: true, chargedUSD: .5 }, { ...second, chargedUSD: .25 }, { provider: 'claude', chargedUSD: 3.125 }];
  assert.doesNotThrow(() => checkOrder(first, []));
  assert.throws(() => checkOrder(second, []), /Next scheduled/);
  assert.doesNotThrow(() => checkOrder(second, rows.slice(0, 1)));
  assert.doesNotThrow(() => checkOrder(third, rows));
  assert.equal(headroom(third, rows), .125);
  assert.equal(headroom(third, rows.slice(0, 2)), .25);
});
