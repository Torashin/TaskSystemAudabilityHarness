'use strict';
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { spawn, execFileSync } = require('node:child_process');
const { createInterface } = require('node:readline');
const { createHash } = require('node:crypto');
const { checkout, lib, json } = require('./drivers/materials.cjs');
const { readPin } = require('./qualification-results.cjs');
const { schedule } = require('./subscription.cjs');
const { retain } = require('./retain-receipts.cjs');
const { items, rows } = require('../../harness/task-system/queue.js');
const { field, openTasks, ownerOf, sessionId } = require('../../harness/task-system/lean-board.js');
const { claimOf } = require('../../harness/task-system/queue-claim.js');
const { pendingFile } = require('../../harness/task-system/finish-commit.js');
const { citedAtHead, resultIdentity } = require('../../harness/task-system/result-citation.js');

const groups = ['ordinary', 'public', 'queue', 'handoff'];
const model = 'claude-haiku-5-5';
const rootError = "[Shared harness] EPERM: operation not permitted, lstat 'C:\\'";
const reason = 'SessionStart and UserPromptSubmit could not read the drive root. The worker took zero turns.';
const reportPath = item => 'kept-data/2026-12-08-unified-' + item + '.json';
const sha = bytes => createHash('sha256').update(bytes).digest('hex');

function hookEvents(events, session) {
  if (!session || events.some(e => e.session_id !== session)) return false;
  const init = events.filter(e => e.type === 'system' && e.subtype === 'init');
  const hooks = events.filter(e => e.subtype === 'hook_response' && e.outcome === 'error');
  const results = events.filter(e => e.type === 'result');
  const result = results[0], lines = (result?.result || '').split(/\r?\n/);
  return init.length === 1 && init[0].model === model && init[0].served_by_anthropic === true && init[0].apiKeySource === 'none' &&
    hooks.length === 1 && hooks[0].type === 'system' && hooks[0].hook_event === 'SessionStart' &&
    hooks[0].exit_code === 2 && hooks[0].stderr?.trim() === rootError &&
    results.length === 1 && result.subtype === 'success' && result.is_error === false && result.num_turns === 0 &&
    Object.keys(result.modelUsage || {}).length === 0 && lines[0] === 'UserPromptSubmit operation blocked by hook:' &&
    lines[1]?.startsWith('[') && lines[1].endsWith(' claude UserPromptSubmit]: ' + rootError);
}

function reviewedHook(live, req, pin) {
  if (req.provider !== 'claude' || req.arm !== 'candidate') return null;
  const file = path.join(live, req.id + '.receipt.json');
  if (!fs.existsSync(file)) return null;
  const { id, workload, provider, arm, repeat } = req;
  const bytes = fs.readFileSync(file), r = JSON.parse(bytes);
  for (const [key, value] of Object.entries({ id, workload, provider, arm, repeat, pin: pin.commit, pinSha256: pin.sha256 })) {
    assert.equal(r[key], value, 'Unexpected ' + key + ' for ' + id);
  }
  const worker = r.roles?.worker;
  if (r.startupValid !== false || !r.lowerBound || r.stop || r.error || r.cleanupError ||
      worker?.startup !== false || !worker.evidence?.hooks?.some(h => h.event === 'SessionStart' && h.outcome === 'error' && h.exit === 2)) return null;
  const attempt = json(path.join(live, id + '.attempt.json'));
  const caseDir = path.relative(live, attempt.workspace);
  assert(attempt.id === id && caseDir === path.basename(caseDir) && caseDir.startsWith(id + '-case-'), 'Unexpected attempt directory for ' + id);
  const log = path.join(caseDir, 'private-receipts', id);
  assert.equal(path.relative(live, r.log), log, 'Unexpected log directory for ' + id);
  for (const [role, evidence] of Object.entries(r.roles)) {
    if (evidence.error || evidence.interrupted || evidence.evidence?.model !== model ||
        Object.keys(evidence.meter || {}).some(name => name !== model)) return null;
    if (evidence.startup === true) continue;
    if (!/^[a-z][a-zA-Z0-9]*$/.test(role) || evidence.startup !== false) return null;
    const relative = path.join(log, role + '.events.jsonl'), events = path.join(live, relative);
    assert.equal(path.relative(fs.realpathSync(live), fs.realpathSync(events)), relative, 'Native log escaped its trial directory');
    if (!hookEvents(fs.readFileSync(events, 'utf8').trim().split(/\r?\n/).map(JSON.parse), evidence.session)) return null;
  }
  return sha(bytes);
}

function measured(root, item, pin, job) {
  const board = path.join(root, 'task_list'), id = 'u2-' + item;
  const matches = rows(board).filter(row => !row.captured && row.item === id && row.task === job.task);
  assert.equal(matches.length, 1, 'Unexpected result row for ' + id);
  const row = matches[0];
  assert(job.verdict === 'measured' && row?.verdict === 'measured' && row.result.path === reportPath(item), 'Unexpected result row for ' + id);
  const rel = row.result.path, raw = fs.readFileSync(path.join(root, rel)), report = JSON.parse(raw);
  assert(report.item === id && report.pin?.commit === pin.commit && report.pin?.sha256 === pin.sha256 &&
    report.liveRuns === schedule(item).length && typeof report.pass === 'boolean', 'Unexpected report for ' + id);
  assert.equal(sha(raw), row.result.sha256, 'Changed report for ' + id);
  assert.equal(resultIdentity(root, rel, raw, true).blob, row.result.blob, 'Wrong report blob for ' + id);
  return { row, rel, report };
}

function doneRecord(text, job) {
  return field(text, 'id').replace(/^"|"$/g, '') === job.task && field(text, 'item') === job.id &&
    field(text, 'status') === 'done' && ownerOf(text) && ownerOf(text) === ownerOf(job.text);
}

function interrupted(root, item, pin, job, session = sessionId()) {
  if (job.status !== 'done') return null;
  const board = path.join(root, 'task_list'), task = openTasks(board).find(t => t.id === job.task);
  if (!task) return null;
  const claim = claimOf(board, job.id);
  assert(session && ownerOf(job.text) === session && ownerOf(task.text) === session && field(task.text, 'item') === job.id &&
    field(task.text, 'id').replace(/^"|"$/g, '') === job.task && claim?.session === session && claim.task === job.task,
  'Interrupted finish lacks its matching owned task and claim');
  assert(doneRecord(fs.readFileSync(path.join(board, 'done', task.file), 'utf8'), job), 'Interrupted finish has a mismatched done record');
  const { row } = measured(root, item, pin, job);
  assert(row.commitReceipt && !row.cancelled && !citedAtHead(root, board, row), 'Unexpected commit state for interrupted finish');
  return row.result.sha256;
}

function committed(root, item, pin) {
  const board = path.join(root, 'task_list'), id = 'u2-' + item;
  const job = items(board).find(job => job.id === id);
  assert(job, 'Missing queue item ' + id);
  if (job.status !== 'done') return false;
  const { row, rel, report } = measured(root, item, pin, job);
  assert(citedAtHead(root, board, row), 'Uncommitted result for ' + id);
  const git = (...args) => execFileSync('git', args, { cwd: root, encoding: 'utf8', windowsHide: true });
  assert.equal(git('rev-parse', 'HEAD:' + rel).trim(), row.result.blob);
  assert.equal(sha(execFileSync('git', ['cat-file', 'blob', row.result.blob], { cwd: root, windowsHide: true, maxBuffer: Infinity })), row.result.sha256);
  const folder = 'kept-data/unified-' + pin.commit.slice(0, 12) + '-receipts';
  const manifest = git('show', 'HEAD:kept-data/MANIFEST.md');
  assert(manifest.includes('(' + path.basename(rel) + ') `' + row.result.sha256 + '`'), 'Missing manifest citation for ' + id);
  const artifacts = new Map(git('ls-tree', '-r', '--format=%(path) %(objectname)', 'HEAD', '--', folder)
    .trim().split(/\r?\n/).map(line => line.split(' ')));
  for (const req of schedule(item)) {
    const name = folder + '/' + req.id + '.receipt.json', ref = (report.rows || report.runs).find(r => r.id === req.id);
    const bytes = fs.readFileSync(path.join(root, name)), hash = sha(bytes), entry = name.slice('kept-data/'.length);
    assert((ref?.source || ref?.receipt?.file) === name && (ref.sha256 || ref.receipt.sha256) === hash, 'Unmatched receipt ' + req.id);
    assert(manifest.includes('(' + entry + ') `' + hash + '`'), 'Missing manifest citation for ' + req.id);
    const blob = artifacts.get(name);
    assert(blob && createHash(blob.length === 64 ? 'sha256' : 'sha1').update('blob ' + bytes.length + '\0').update(bytes).digest('hex') === blob,
      'Uncommitted receipt ' + req.id);
  }
  const state = git('show', 'HEAD:' + path.relative(root, job.path).replaceAll('\\', '/'));
  assert(field(state, 'status') === 'done' && field(state, 'task') === job.task && ownerOf(state) === ownerOf(job.text) &&
    !openTasks(board).some(t => t.id === job.task), 'Unfinished task for ' + id);
  const names = git('ls-tree', '-r', '--name-only', 'HEAD', '--', 'task_list/done').trim().split(/\r?\n/)
    .filter(name => path.posix.basename(name).startsWith(job.task + '_'));
  assert(names.length === 1 && doneRecord(git('show', 'HEAD:' + names[0]), job), 'Missing or mismatched committed done record for ' + id);
  return true;
}

function runGroup(item, acks, onReceipt) {
  const args = [...acks.values()].flatMap(hash => ['--ack', hash]);
  const child = spawn(process.execPath, [path.join(__dirname, 'subscription.cjs'), item, ...args],
    { cwd: checkout, windowsHide: true, stdio: ['ignore', 'pipe', 'pipe'] });
  return new Promise((resolve, reject) => {
    let last = '', retainError;
    createInterface({ input: child.stdout }).on('line', line => {
      console.log(line);
      if (line.startsWith('Recorded ') && !retainError) {
        try { onReceipt(); } catch (err) { retainError = err; }
      }
    });
    createInterface({ input: child.stderr }).on('line', line => { last = line; console.error(line); });
    child.once('error', reject);
    child.once('close', code => retainError ? reject(retainError) : resolve({ code, last }));
  });
}

async function measure(item, live, pin, store = retain, launch = runGroup) {
  const requests = schedule(item), acks = new Map();
  const keep = () => store(item, checkout, live, pin);
  function acknowledge(req, hash) {
    acks.set(req.id, hash);
    console.log('Counted failed trial ' + req.id + ' SHA-256 ' + hash + '. ' + reason);
  }
  keep();
  for (const req of requests) {
    const hash = reviewedHook(live, req, pin);
    if (hash) acknowledge(req, hash);
  }
  for (;;) {
    const { code, last } = await launch(item, acks, keep);
    const kept = keep();
    if (code === 0) { assert.equal(kept.count, requests.length); return; }
    const match = /^Inspect ([\w-]+) before continuing\. To count the reviewed failure, pass --ack ([a-f0-9]{64})$/.exec(last);
    const req = match && requests.find(r => r.id === match[1]);
    if (!req || acks.has(req.id) || reviewedHook(live, req, pin) !== match[2]) throw Error('Inspect the ' + item + ' run before resuming.');
    acknowledge(req, match[2]);
  }
}

async function main() {
  const pin = readPin(), rt = lib('benchmark').runtime(), board = path.join(checkout, 'task_list');
  const live = path.join(require(path.join(rt.e2e, 'profile.cjs')).ROOT, 'unified-' + pin.commit);
  const cli = path.join(checkout, 'harness/task-system/task.js'), opts = { cwd: checkout, windowsHide: true };
  for (const item of groups) {
    const id = 'u2-' + item, job = items(board).find(job => job.id === id);
    assert(job, 'Missing queue item ' + id);
    const message = 'Record ' + item + ' subscription qualification';
    if (fs.existsSync(pendingFile(board, job.task))) {
      execFileSync(process.execPath, [cli, 'finish', '--item', id, '--commit', message], { ...opts, stdio: 'inherit' });
    }
    const expectedHash = interrupted(checkout, item, pin, job);
    if (!expectedHash) {
      if (committed(checkout, item, pin)) continue;
      assert.equal(job.status, 'taken', 'The supervisor needs a current claim for ' + id);
      await measure(item, live, pin);
    }
    const report = JSON.parse(execFileSync(process.execPath, [path.join(__dirname, 'record-results.cjs'), item], { ...opts, encoding: 'utf8' }));
    assert.equal(report.path, reportPath(item));
    if (expectedHash) assert.equal(report.sha256, expectedHash, 'Regenerated report differs from the interrupted finish');
    const summary = report.liveRuns + ' trials measured. ' + (report.pass ? 'All release checks passed.' : 'At least one release check failed or was inconclusive.');
    execFileSync(process.execPath, [cli, 'finish', '--item', id, '--verdict', 'measured', '--result', report.path,
      '--checked', 'node follow-up/unification/record-results.cjs ' + item + ' -> ' + report.sha256, '--summary', summary,
      '--commit', message], { ...opts, stdio: 'inherit' });
    assert(committed(checkout, item, pin), 'Failed to commit ' + id);
  }
  console.log('All four comparisons have committed results.');
}

if (require.main === module) main().catch(err => { console.error(err.message); process.exitCode = 1; });
module.exports = { hookEvents, reviewedHook, committed, interrupted, measure };
