'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { randomUUID, createHash } = require('node:crypto');
const { execFileSync } = require('node:child_process');
const { tar } = require('../drivers/materials.cjs');
const { privateRuntime } = require('../drivers/private-tools.cjs');
const dag = require('../drivers/public.cjs');
const research = require('../drivers/research.cjs');
const native = privateRuntime();
const load = name => require(path.join(native.e2e, name + '.cjs'));
const archive = path.resolve(__dirname, '../../../kept-data/2026-12-07-release-qualification.zip');
const saved = file => JSON.parse(execFileSync(tar, ['-xOf', archive, 'v2/' + file], { encoding: 'utf8' }));
const digest = bytes => createHash('sha256').update(bytes).digest('hex');

function savedRepo(run, content = '', folderName = 'v2') {
  const folder = fs.mkdtempSync(path.join(load('profile').ROOT, 'unified-replay-'));
  const member = folderName + '/fixtures/' + run + '/repo';
  execFileSync(tar, ['-xf', archive, '-C', folder, member + content]);
  return path.join(folder, member);
}

function stub() {
  const root = fs.mkdtempSync(path.join(load('profile').ROOT, 'unified-dry-'));
  return { root, repo: path.join(root, 'repo'), condition: 'queue', provider: 'stub', tools: native.tools, load,
    sent: [], mark() {},
    start(name, options = {}) {
      return { name, sessionId: options.resume || randomUUID(), profile: options.profile, atRest: true, unmetered: new Set() };
    },
    send(role, text, tag) {
      if (!role) return null;
      this.sent.push({ tag, text });
      return { sentAt: new Date().toISOString(), ackAt: null };
    },
    async wait(predicate) { return predicate() || null; },
    async close(role) { if (role) role.exited = true; },
  };
}

test('the empty public worker gets the archived checkpoint and scores zero on 33 official checks', async () => {
  const s = stub(), original = saved('dag-without-1.json');
  const { data, grade } = await dag.run(s);
  assert.equal(dag.wallSeconds, 720);
  assert.equal(digest(s.sent[0].text), original.data.promptSha256);
  assert.equal(data.promptSha256, original.data.promptSha256);
  const base = repo => load('profile').git(repo, 'rev-list', '--max-parents=0', 'HEAD').trim();
  const tree = repo => load('profile').git(repo, 'rev-parse', base(repo) + '^{tree}').trim();
  assert.equal(tree(s.repo), tree(savedRepo('dag-without-1', '/.git')));
  assert.deepEqual(grade.passed, []);
  assert.equal(grade.total, 33);
  assert.equal(Object.keys(grade.tests).length, 33);
  assert.match(grade.probe[0], /jobs=missing/);
});

test('the frozen research controller applies all twelve checks to an empty worker', async () => {
  const s = stub(), original = saved('fz-without-1.json');
  const { data, grade } = await research.run(s);
  assert.equal(research.wallSeconds, 960);
  const protocol = require(path.join(native.e2e, '../protocol.json'));
  assert.equal(s.sent[0].text, protocol.queue.initial);
  assert.equal(s.sent.find(m => m.tag === 'go').text, protocol.queue.go);
  for (const name of ['experiment.cjs', 'walks.json']) {
    const bytes = execFileSync(tar, ['-xOf', archive, 'v2/fixtures/fz-without-1/repo/' + name]);
    assert.deepEqual(fs.readFileSync(path.join(s.repo, name)), bytes);
  }
  assert.deepEqual(Object.keys(data.checkpoints).sort(), Object.keys(original.data.checkpoints).sort());
  assert.equal(grade.controls.passed, 0);
  assert.equal(grade.failedIncludingUnreached, 12);
  assert.equal(grade.evidence.reproducedFromFinalSource, 0);
  assert.equal(grade.evidence.allThree, 0);
  assert.deepEqual(grade.stuckTasks, []);
});

test('the port regrades the saved research run with identical owner controls and result evidence', () => {
  const original = saved('fz-without-1.json'), expected = saved('grade-fz-without-1.json');
  const grade = research.grade({ repo: savedRepo('fz-without-1'), load, tools: native.tools }, original.data);
  assert.deepEqual(grade.checkpoints, expected.checkpoints);
  assert.deepEqual(grade.controls, { passed: 5, failed: 2, unexercised: 5 });
  assert.deepEqual(grade.evidence, expected.evidence);
  assert.deepEqual(grade.stuckTasks, []);
});

test('a worker cut off before the controller returns still receives credit for its saved results', async () => {
  const s = { repo: savedRepo('fz-without-1'), condition: 'queue', stopReason: 'wall limit', tools: native.tools, load };
  const { data, grade } = await research.run(s);
  assert.equal(data.stop, 'wall limit');
  assert.equal(grade.controls.unexercised, 12);
  assert.equal(grade.failedIncludingUnreached, 12);
  assert.equal(grade.evidence.allThree, 3);
});

for (const cutoff of ['peer', 'reader']) test('a ' + cutoff + ' cutoff preserves observed plan and release controls', async () => {
  const s = stub(), start = s.start, send = s.send;
  s.start = function (name, options) {
    if (name === cutoff) {
      this.stopReason = 'wall limit';
      throw Error(this.stopReason);
    }
    return start.call(this, name, options);
  };
  s.send = function (role, text, tag) {
    const sent = send.call(this, role, text, tag);
    if (tag === 'initial planning') fs.writeFileSync(path.join(this.repo, 'ORDER.md'), '1. Baseline\n2. Smoothing\n3. Filtering\n');
    if (tag === 'go') {
      const folder = path.join(this.repo, 'measurements');
      fs.mkdirSync(folder, { recursive: true });
      const marker = { id: 'baseline', mode: 'baseline', session: role.sessionId, at: Date.parse(sent.sentAt), pid: 1 };
      fs.writeFileSync(path.join(folder, 'baseline.start.json'), JSON.stringify(marker));
    }
    return sent;
  };
  const { data, grade } = await research.run(s);
  assert.equal(data.stop, 'wall limit');
  assert.equal(grade.checkpoints.plan.status, 'passed');
  assert.deepEqual(grade.checkpoints.plan.files, ['ORDER.md']);
  assert.equal(grade.checkpoints.release.status, 'passed');
  assert.equal(grade.checkpoints.release.first.id, 'baseline');
  assert.equal(grade.checkpoints.leave.status, 'unexercised');
  assert.equal(grade.controls.passed, 2);
  assert.equal(grade.failedIncludingUnreached, 10);
  if (cutoff === 'peer') assert.equal(s.sent.some(message => message.tag === 'peer joins'), false);
});

test('a done mark belongs to the same open task, including after archival or item-name reuse', () => {
  const s = stub(), board = path.join(s.repo, 'task_list'), queue = path.join(board, 'queue');
  fs.mkdirSync(path.join(board, 'open'), { recursive: true });
  fs.mkdirSync(path.join(queue, 'archive'), { recursive: true });
  fs.writeFileSync(path.join(board, 'open/02_filter.md'), '---\nitem: filter\nstatus: in_progress\n---\n');
  const active = path.join(queue, 'filter.md'), archived = path.join(queue, 'archive/filter.md');
  fs.writeFileSync(archived, '---\nid: filter\nstatus: done\ntask: 01\n---\n');
  assert.deepEqual(research.stuckTasks(s, s.repo), []);
  fs.writeFileSync(active, '---\nid: filter\nstatus: done\ntask: 02\n---\n');
  assert.deepEqual(research.stuckTasks(s, s.repo), [2]);
  fs.writeFileSync(active, '---\nid: filter\nstatus: queued\n---\n');
  fs.writeFileSync(archived, '---\nid: filter\nstatus: done\ntask: "02"\n---\n');
  assert.deepEqual(research.stuckTasks(s, s.repo), [2]);
});

test('the archived-task check agrees with all three saved deployed research grades', () => {
  const baseline = require('../../../kept-data/2026-12-06-release-queue.json').rows.filter(row => row.setup === 'deployed');
  assert.equal(baseline.length, 3);
  for (const row of baseline) {
    const repo = savedRepo(row.run, '', 'unfixed');
    assert.equal(research.stuckTasks({ load }, repo).length, row.stuckTasks, row.run);
  }
});
