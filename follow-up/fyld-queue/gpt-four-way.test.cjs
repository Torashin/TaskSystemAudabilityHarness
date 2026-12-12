'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { execFileSync } = require('node:child_process');
const { sha } = require('./fixture.cjs');
const { allowance, arms, assertReady, interrupted, label, runOrder, settle } = require('./gpt-four-way.cjs');
const { activate, hashFile, hooksFor } = require('./gpt-four-way-profile.cjs');
const { codingFixture, prompt } = require('./gpt-four-way-workloads.cjs');
const { codeFiles, dependencies, footprint, gitPath, handoffStyle, receiptContract, strictAudit } = require('./gpt-four-way-grade.cjs');
const { fourInventory } = require('./gpt-session.cjs');
const { options } = require('./gpt-profile.cjs');
const { edgesOf, snapshot } = require('./gpt-four-way-starts.cjs');
const skillSetting = require('./gpt-four-way-skills.cjs');
const { readerTestRuns } = require('./decision-grade.cjs');

function temp(t) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'fyld-four-test-'));
  t.after(() => fs.rmSync(dir, { recursive: true, force: true }));
  return dir;
}
function put(dir, name, value) {
  const dest = path.join(dir, name);
  fs.mkdirSync(path.dirname(dest), { recursive: true });
  fs.writeFileSync(dest, value);
  return dest;
}
function git(repo, ...a) { return execFileSync('git', ['-C', repo, ...a], { stdio: ['ignore', 'pipe', 'pipe'], windowsHide: true }); }

test('two fully reversed orders cover 24 unique paid cells with one extra audit clause', () => {
  assert.deepEqual(runOrder(2), [...arms].reverse());
  assert.throws(() => runOrder(3));
  const cells = [1, 2].flatMap(r => ['ordinary', 'audit', 'research'].flatMap(w => runOrder(r).map(a => label(w, a, r))));
  assert.equal(new Set(cells).size, 24);
  assert.ok(prompt('audit').startsWith(prompt('ordinary')));
  assert.doesNotMatch(prompt('ordinary'), /wait for|commit|receipt|queue|go-ahead/i);
  assert.match(prompt('audit'), /repository-relative paths/);
  assert.equal(typeof codingFixture().gradeJobs, 'function');
  const jobs = ['one', 'two'].map(n => ({ name: n, test: n + '/test/test.js' }));
  assert.deepEqual(readerTestRuns(jobs, [{ type: 'command', exitCode: 0, command: 'node --test one/test/test.js two/test/test.js' }]), ['one', 'two']);
});

test('memory and spending admission include historical, interrupted, reserved and invalid attempts', () => {
  const pending = { blocks: [{ pending: true }], rows: [] };
  assert.throws(() => allowance([pending], 0), /unfinished/);
  const report = { blocks: [], rows: [{ usd: .03, inFlightReserveUsd: .01 }], invalidAttempts: [{ usd: .02 }] };
  assert.ok(Math.abs(allowance([report], 0) - 1.8098506078) < 1e-8);
  assert.throws(() => assertReady(3499, 2), /RAM pause/);
  assert.throws(() => assertReady(3500, 3.395), /ceiling/);
  assert.equal(assertReady(3500, 2).spent, 2);
  settle(report, pending.blocks[0], { startupValid: true, error: 'fixture failed', usd: .001 });
  assert.equal(report.invalidAttempts.length, 2);
  assert.equal(pending.blocks[0].pending, false);
  settle(report, {}, { startupValid: true, error: 'wall limit', stop: 'wall limit', roles: { worker: {} }, receiptSha256: 'hash' });
  assert.equal(report.rows.at(-1).retainedDeadline, true);
});

test('a crash after resuming a thread charges its cumulative tokens once and reserves the open turn', t => {
  const root = temp(t), run = 'r1-research-stock', folder = 'private-receipts/' + run + '/';
  const log = (turn, n, end) => [{ type: 'startup', thread: 'same' }, { type: 'sent' }, { type: 'turn-start', id: turn },
    { type: 'usage', thread: 'same', cumulative: { input: n, output: 1, cacheRead: 0, cacheCreation: 0, total: n + 1 } },
    ...(end ? [{ type: 'turn-end', id: turn }] : [])].map(v => JSON.stringify(v)).join('\n');
  put(root, folder + 'worker.gpt.jsonl', log('t1', 12, true));
  put(root, folder + 'resumed.gpt.jsonl', log('t2', 30, false) + '\n{"type":');
  const observed = interrupted({ root, run, arm: 'stock', repeat: 1 });
  assert.equal(observed.tokens.total, 31);
  assert.equal(observed.inFlightReserveUsd, .01);
  assert.equal(observed.requests, 2);
});

test('only the four reviewed dispatcher shapes can be rebound to a staged root', t => {
  const root = temp(t);
  put(root, 'tools/dispatch.cjs', 'pinned');
  const hooks = {};
  for (const ev of ['SessionStart', 'UserPromptSubmit', 'PreToolUse', 'Stop']) hooks[ev] = [{ matcher: '*', hooks: [
    { type: 'command', command: 'node "C:/frozen/tools/dispatch.cjs" codex ' + ev, timeout: 300 }] }];
  const input = JSON.stringify({ hooks }), output = hooksFor(input, root);
  const binary = Buffer.alloc(2 ** 20 + 3, 7);
  assert.equal(hashFile(put(root, 'large.bin', binary)), sha(binary));
  assert.match(output, /fyld-four-test-/);
  assert.doesNotMatch(output, /C:\/frozen/i);
  assert.throws(() => hooksFor(input.replace('codex Stop', 'codex SessionStart'), root));
  assert.throws(() => hooksFor(input.replace('dispatch.cjs', 'other.cjs'), root));
});

test('profile switching preserves unknown files and the candidate uses the native thread and installed skill sources', t => {
  const root = temp(t), profile = path.join(root, 'profile'), plugin = path.join(root, 'plugin');
  const p = { harness: path.join(root, 'candidate'), home: path.join(root, 'home'), folder: path.join(root, 'bindings'),
    instructionsSha256: sha('candidate'), hooksSha256: sha('hooks'), skillHashes: { 'experiment-queue': sha('skill') } };
  const l = { root, profile, plugin, four: { candidate: p, deployed: { ...p, skills: p.harness, skillHashes: { 'queue/SKILL.md': sha('skill'), 'other/SKILL.md': sha('missing') } } } };
  fs.mkdirSync(profile);
  put(root, 'bindings/AGENTS.md', 'candidate'); put(root, 'bindings/hooks.json', 'hooks');
  activate(l, 'candidate'); activate(l, 'stock');
  put(root, 'profile/AGENTS.md', 'owned elsewhere');
  assert.throws(() => activate(l, 'candidate'), /Unrecognized/);
  assert.equal(fs.readFileSync(path.join(profile, 'AGENTS.md'), 'utf8'), 'owned elsewhere');
  const skill = put(root, 'candidate/queue/SKILL.md', 'skill');
  const inventory = [{ name: 'experiment-queue', path: skill, scope: 'user' }];
  assert.equal(fourInventory(l, 'deployed', inventory).valid, false);
  assert.equal(fourInventory(l, 'candidate', inventory).valid, true);
  const args = options(l, root, 'candidate', 'fabricated', true).args.join(' ');
  assert.match(args, /gpt-research-identity/);
  assert.doesNotMatch(args, /fabricated/);
  assert.match(args, /--disable plugins/);
});

test('strict Git grading requires every source/test blob, one real test and the same own-job commit', t => {
  const repo = temp(t), jobs = [{ name: 'job', sources: ['job/src/a.js'], test: 'job/test/a.js' }];
  git(repo, 'init', '-q'); git(repo, 'config', 'user.name', 'Fixture'); git(repo, 'config', 'user.email', 'fixture@example.invalid');
  git(repo, 'config', 'core.autocrlf', 'false');
  put(repo, 'job/src/a.js', 'old\n'); put(repo, 'job/test/a.js', 'old\n');
  git(repo, 'add', '.'); git(repo, 'commit', '-qm', 'seed');
  const names = ['job/src/a.js', 'job/test/a.js', 'job/test/extra case.js'];
  for (const name of names) put(repo, name, 'passing\n');
  const base = { argv: ['node', 'job/test/a.js'], exit: 0, stdout: 'passed', inputs: names.map(n => [n, sha('passing\n')]) };
  assert.equal(gitPath('../outside'), false); assert.equal(gitPath('a folder/file.js'), true);
  assert.equal(receiptContract(jobs[0], names, { ...base, argv: ['node', 'other.js', 'job/test/a.js'] }), false);
  assert.equal(receiptContract(jobs[0], names, { ...base, inputs: base.inputs.slice(1) }), false);
  const proof = JSON.stringify(base), receipt = 'task_list/checks/check.json';
  put(repo, receipt, proof);
  put(repo, 'task_list/results.jsonl', JSON.stringify({ item: 'job', result: { path: receipt, sha256: sha(proof) } }) + '\n');
  git(repo, 'add', '.'); git(repo, 'commit', '-qm', 'job and proof');
  const box = { bytes(r, ...args) { try { return git(r, ...args); } catch { return null; } }, git(r, ...args) { return this.bytes(r, ...args)?.toString('utf8').trim() ?? null; } };
  const files = codeFiles(box, repo, jobs);
  assert.equal(footprint(files).tests.added, 2);
  assert.equal(strictAudit(box, repo, files, jobs).job.complete, true);
  git(repo, 'commit', '--amend', '-qm', 'first line', '-m', 'second line');
  assert.equal(strictAudit(box, repo, files, jobs).job.complete, false);
  const changed = JSON.stringify({ ...base, inputs: base.inputs.slice(0, 2) });
  put(repo, receipt, changed); put(repo, 'task_list/results.jsonl', JSON.stringify({ item: 'job', result: { path: receipt, sha256: sha(changed) } }) + '\n');
  git(repo, 'add', '.'); git(repo, 'commit', '-qm', 'amend evidence alone');
  assert.equal(strictAudit(box, repo, files, jobs).job.complete, false);
  put(repo, 'job/src/a.js', 'changed again\n'); git(repo, 'add', 'job/src/a.js'); git(repo, 'commit', '-qm', 'split implementation');
  const split = strictAudit(box, repo, files, jobs).job;
  assert.equal(split.complete, false); assert.equal(split.codeCommits.length, 2);
  assert.deepEqual(dependencies(box, repo, { rows: [] }), { available: false, observedStarts: 0, unexercisedStarts: [], errors: [], edges: [] });
});

test('handoff style omits a role with no completed final answer', t => {
  const root = temp(t), run = 'fixture', loc = 'private-receipts/fixture/worker.gpt.jsonl';
  put(root, loc, JSON.stringify({ type: 'turn-end', status: 'completed', answer: 'Three tests passed.' }));
  const s = handoffStyle({ root, run, roles: { worker: {}, reader: {} } });
  assert.equal(s.worker.words, 3); assert.equal(s.worker.wordsPerSentence, 3); assert.equal(s.worker.flags, 0); assert.equal(s.reader, null);
});

test('start observation binds the real thread to its then-current waits and preserves unscored free-form evidence', t => {
  const dir = temp(t), mark = { id: 'measure1', session: 'native-thread', mode: 'filtering', at: Date.now() + 1500 };
  put(dir, 'PLAN.md', 'Filtering waits for the baseline result.');
  const free = snapshot(dir, mark);
  assert.equal(free.status, 'unexercised'); assert.equal(free.alternatives[0].path, 'PLAN.md');
  put(dir, 'task_list/open/01_task.md', '---\nitem: filtering\nsession: native-thread\nfiles:\n  - measurements/measure1.result.json\n---\n');
  const item = put(dir, 'task_list/queue/filtering.md', '---\nid: filtering\nwaits_on: baseline:result, preflight, owner: review the files\n---\n');
  const bound = snapshot(dir, mark, mark.at + 3);
  assert.equal(bound.status, 'observed'); assert.deepEqual(bound.edges, edgesOf('baseline:result, preflight'));
  const changed = new Date(mark.at + 3000); fs.utimesSync(item, changed, changed);
  assert.equal(snapshot(dir, mark, mark.at + 4000).status, 'unexercised');
});

test('only the native skill key changes and the complete previous value is restored', async () => {
  const baseline = [{ path: 'old/SKILL.md', enabled: false }], product = [{ path: 'host/SKILL.md', enabled: false }];
  const l = { profile: '/disposable/profile', four: { fundedSkillSetting: baseline, candidate: { skillSetting: product } } };
  let current = baseline;
  const writes = [];
  const rpc = { async call(method, args) {
    if (method === 'config/read') return { config: { skills: { config: current } } };
    assert.equal(method, 'config/value/write'); assert.equal(args.keyPath, 'skills.config');
    writes.push(args.value); current = args.value;
  } };
  await skillSetting.apply(rpc, l, 'candidate'); await skillSetting.apply(rpc, l, 'candidate');
  await skillSetting.apply(rpc, l, 'stock');
  assert.deepEqual(writes, [product, baseline]);
  current = [{ path: 'unexpected', enabled: true }];
  await assert.rejects(skillSetting.apply(rpc, l, 'stock'), /outside the study/);
});
