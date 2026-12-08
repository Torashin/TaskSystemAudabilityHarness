'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const os = require('node:os');
const { createHash } = require('node:crypto');
const { execFileSync } = require('node:child_process');
const { committed, interrupted, measure } = require('../campaign.cjs');
const { items } = require('../../../harness/task-system/queue.js');
const { schedule } = require('../subscription.cjs');

const session = 'worker-session', pin = { commit: 'a'.repeat(40), sha256: 'e'.repeat(64) };
function temporary(t) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'local-campaign-'));
  t.after(() => fs.rmSync(dir, { recursive: true, force: true }));
  return dir;
}

test('an unexpected startup failure is retained and stops the repaired comparison', async t => {
  let retained = 0, launched = 0;
  const keep = () => { retained++; return { count: 1 }; };
  const launch = (_item, acks) => {
    assert.deepEqual(acks, []);
    launched++;
    return { code: 1, last: 'Inspect the failed receipt' };
  };
  await assert.rejects(measure('ordinary', temporary(t), pin, keep, launch), /Inspect the failed receipt/);
  assert.equal(launched, 1);
  assert.equal(retained, 2);
});

test('a reviewed receipt needs its explicit acknowledgement on resume', async t => {
  const hash = 'a'.repeat(64);
  const keep = () => ({ count: schedule('ordinary').length });
  await measure('ordinary', temporary(t), pin, keep, (_item, acks) => {
    assert.deepEqual(acks, [hash]);
    return { code: 0 };
  }, [hash]);
});

test('a completed item requires its report, ledger citation, board record and individual receipts in HEAD', t => {
  const root = temporary(t), rel = 'kept-data/2026-12-08-repaired-handoff.json';
  const folder = 'kept-data/unified-' + pin.commit.slice(0, 12) + '-receipts', id = 'r3-handoff';
  for (const name of [folder, 'task_list/queue', 'task_list/open', 'task_list/done', 'task_list/.ids/item-' + id]) fs.mkdirSync(path.join(root, name), { recursive: true });
  function write(name, text) { fs.writeFileSync(path.join(root, name), text); }
  const git = (...args) => execFileSync('git', ['-c', 'core.autocrlf=false', ...args], { cwd: root, encoding: 'utf8', windowsHide: true });
  git('init', '-q');
  git('config', 'core.autocrlf', 'false');
  git('config', 'user.name', 'Test');
  git('config', 'user.email', 'test@example.invalid');
  git('commit', '--allow-empty', '-qm', 'Synthetic base');
  const job = 'task_list/queue/' + id + '.md';
  write(job, '---\nid: ' + id + '\ntask: 9\nstatus: taken\n---\n');
  assert.equal(committed(root, 'handoff', pin), false);
  write(job, '---\nid: ' + id + '\ntask: 9\nsession: ' + session + '\nstatus: done\nverdict: measured\n---\n');
  const receipts = schedule('handoff').map(req => {
    const source = folder + '/' + req.id + '.receipt.json', bytes = JSON.stringify(req);
    write(source, bytes);
    return { id: req.id, source, sha256: createHash('sha256').update(bytes).digest('hex') };
  });
  const manifest = receipts.map(row => '[](' + row.source.slice(10) + ') `' + row.sha256 + '`').join('\n');
  const output = JSON.stringify({ item: id, pin, pass: false, rows: receipts, liveRuns: 9 });
  write(rel, output);
  const hash = createHash('sha256').update(output).digest('hex');
  write('kept-data/MANIFEST.md', manifest + '\n[](' + path.basename(rel) + ') `' + hash + '`\n');
  const openRecord = '---\nid: "9"\nsession: ' + session + '\nitem: ' + id + '\nstatus: in_progress\ntitle: Test\nfiles:\n  - ' + rel +
    '\n  - kept-data/MANIFEST.md\n  - ' + folder + '/*.json\n---\n\n# Test\n';
  const open = 'task_list/open/9_example.md', done = 'task_list/done/9_example.md';
  write(open, openRecord);
  write(done, openRecord.replace('status: in_progress', 'status: done'));
  const claim = 'task_list/.ids/item-' + id + '/attempt.json';
  write(claim, JSON.stringify({ task: '9', session }));
  write('task_list/results.jsonl', JSON.stringify({ item: id, task: '9', verdict: 'measured', commitReceipt: 'sample-retry', result: {
    path: rel, sha256: hash, blob: git('hash-object', rel).trim() } }) + '\n');
  const board = path.join(root, 'task_list'), held = items(board).find(j => j.id === id);
  const resume = () => interrupted(root, 'handoff', pin, held, session);
  assert.equal(resume(), hash);
  write(claim, JSON.stringify({ task: '9', session: 'peer' }));
  assert.throws(resume, /matching owned task/);
  write(claim, JSON.stringify({ task: '9', session }));
  write(done, openRecord);
  assert.throws(resume, /mismatched done record/);
  write(done, openRecord.replace('status: in_progress', 'status: done'));
  write(rel, output + '\n');
  assert.throws(resume, /Changed report/);
  write(rel, output);
  const cli = path.resolve(__dirname, '../../../harness/task-system/task.js');
  execFileSync(process.execPath, [cli, 'finish', '--item', id, '--verdict', 'measured', '--result', rel,
    '--checked', 'node follow-up/unification/record-results.cjs handoff -> ' + resume(), '--summary', 'Nine test receipts.',
    '--commit', 'Record handoff subscription qualification'], {
    cwd: root, windowsHide: true, env: { ...process.env, CODEX_SESSION_ID: session, CLAUDE_CODE_SESSION_ID: '' } });
  assert.equal(fs.readFileSync(path.join(root, 'task_list/results.jsonl'), 'utf8').trim().split('\n').length, 1);
  assert(committed(root, 'handoff', pin));
  git('rm', '--quiet', done);
  git('commit', '-qm', 'Remove synthetic done record');
  assert.throws(() => committed(root, 'handoff', pin), /committed done record/);
  git('revert', '--no-edit', 'HEAD');
  write('kept-data/MANIFEST.md', manifest);
  git('commit', '-qm', 'Remove synthetic report citation', '--', 'kept-data/MANIFEST.md');
  assert.throws(() => committed(root, 'handoff', pin), /manifest citation/);
  git('revert', '--no-edit', 'HEAD');
  write(receipts[0].source, '{}');
  assert.throws(() => committed(root, 'handoff', pin), /Unmatched receipt/);
  write('task_list/results.jsonl', '');
  assert.throws(() => committed(root, 'handoff', pin), /Unexpected result row/);
});
