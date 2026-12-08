'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const os = require('node:os');
const { createHash } = require('node:crypto');
const { execFileSync } = require('node:child_process');
const { hookEvents, reviewedHook, committed, interrupted, measure } = require('../campaign.cjs');
const { items } = require('../../../harness/task-system/queue.js');
const { schedule } = require('../subscription.cjs');

const session = 'worker-session', model = 'claude-haiku-5-5', pin = { commit: 'a'.repeat(40), sha256: 'e'.repeat(64) };
const reason = "[Shared harness] EPERM: operation not permitted, lstat 'C:\\'";
const native = () => [
  { type: 'system', subtype: 'hook_response', hook_event: 'SessionStart', outcome: 'error', exit_code: 2, stderr: reason },
  { type: 'system', subtype: 'init', served_by_anthropic: true, apiKeySource: 'none', model },
  { type: 'result', subtype: 'success', is_error: false, num_turns: 0, modelUsage: {},
    result: 'UserPromptSubmit operation blocked by hook:\n[node dispatch.cjs claude UserPromptSubmit]: ' + reason + '\n\nOriginal prompt: example' },
].map(e => ({ ...e, session_id: session }));
function temporary(t) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'local-campaign-'));
  t.after(() => fs.rmSync(dir, { recursive: true, force: true }));
  return dir;
}

test('only the exact zero-turn hook refusal from the signed-in Haiku session qualifies', () => {
  assert(hookEvents(native(), session));
  const changes = [[0, { hook_event: 'UserPromptSubmit' }], [0, { stderr: 'Quota exceeded' }], [0, { outcome: 'success' }],
    [1, { model: 'other' }], [1, { apiKeySource: 'environment' }], [2, { num_turns: 1 }], [2, { session_id: 'other' }],
    [2, { modelUsage: { alternate: {} } }], [2, { result: 'Failed\n\nOriginal prompt: ' + native()[2].result }]];
  for (const [i, fields] of changes) {
    const events = native(); Object.assign(events[i], fields);
    assert(!hookEvents(events, session));
  }
  assert(!hookEvents([...native(), native()[2]], session));
});

test('an acknowledgement is reproducible from the exact receipt and its private native log', async t => {
  const dir = temporary(t), req = schedule('ordinary').find(r => r.provider === 'claude' && r.arm === 'candidate');
  const workspace = path.join(dir, req.id + '-case-sample'), log = path.join(workspace, 'private-receipts', req.id);
  fs.mkdirSync(log, { recursive: true });
  fs.writeFileSync(path.join(dir, req.id + '.attempt.json'), JSON.stringify({ ...req, workspace }));
  const worker = { startup: false, session, evidence: { model, hooks: [{ event: 'SessionStart', outcome: 'error', exit: 2 }] } };
  const original = { ...req, roles: { worker }, pin: pin.commit, pinSha256: pin.sha256, startupValid: false, lowerBound: true, log };
  const write = (changes = {}) => fs.writeFileSync(path.join(dir, req.id + '.receipt.json'), JSON.stringify({ ...original, ...changes }));
  const events = path.join(log, 'worker.events.jsonl');
  fs.writeFileSync(events, native().map(e => JSON.stringify(e)).join('\n'));
  write();
  const read = () => reviewedHook(dir, req, pin), expected = createHash('sha256').update(JSON.stringify(original)).digest('hex');
  assert.equal(read(), expected);
  assert.equal(read(), expected);
  const receipts = () => ({ count: 18 });
  const prior = [];
  const stop = 'Inspect ' + req.id + ' before continuing. To count the reviewed failure, pass --ack ' + expected;
  fs.unlinkSync(path.join(dir, req.id + '.receipt.json'));
  await measure('ordinary', dir, pin, receipts, (_item, acks) => {
    prior.push([...acks.values()]);
    if (prior.length === 1) { write(); return { code: 1, last: stop }; }
    assert.equal(prior.length, 2);
    return { code: 0 };
  });
  assert.deepEqual(prior, [[], [expected]]);
  let tried = 0;
  await assert.rejects(measure('ordinary', dir, pin, receipts, (_item, acks) => {
    tried++;
    assert.deepEqual([...acks.values()], [expected]);
    return { code: 1, last: 'Unrelated failure' };
  }), /Inspect the ordinary run/);
  assert.equal(tried, 1);
  for (const change of [{ cleanupError: true }, { stop: 'auth' }, { error: 'quota' }, { startupValid: true },
    { roles: { worker, reader: { startup: true, evidence: { model: 'other' } } } }]) {
    write(change); assert.equal(read(), null);
  }
  write({ log: path.dirname(dir) });
  assert.throws(read, /Unexpected log directory/);
  write({ pinSha256: 'wrong' });
  assert.throws(read, /Unexpected pinSha256/);
  write(); fs.writeFileSync(events, JSON.stringify(native()[1]));
  assert.equal(read(), null);
});

test('a completed item requires its report, ledger citation, board record and individual receipts in HEAD', t => {
  const root = temporary(t), rel = 'kept-data/2026-12-08-unified-handoff.json';
  const folder = 'kept-data/unified-' + pin.commit.slice(0, 12) + '-receipts', id = 'u2-handoff';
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
