'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { execFileSync } = require('node:child_process');
const { createHash } = require('node:crypto');
const ordinary = require('../qualification-results.cjs');
const publicCoding = require('../public-results.cjs');
const queue = require('../queue-results.cjs');
const { summarize, section, addFindings, terminalGroup } = require('../decision.cjs');

const frozen = require('../../../kept-data/2026-12-07-unified-qualification-pin.json');
const pin = { commit: frozen.commit, file: 'unit-test-pin.json', sha256: 'a'.repeat(64) };
const providers = ['codex', 'claude'];
const meter = (tokens, lowerBound = false) => ({ tokens, lowerBound });

function unitReports(fail) {
  const previous = [...ordinary.savedRows('codex'), ...ordinary.savedRows('claude')].filter(r => r.arm === 'previous');
  const ordinaryRows = [...previous], queueRows = queue.historical('queue', []).filter(r => r.arm === 'previous');
  const handoffRows = [], publicRuns = [];
  for (const provider of providers) for (const arm of ['candidate', 'deployed']) {
    for (let repeat = 1; repeat <= (provider === 'codex' ? 7 : 6); repeat++) {
      const id = [provider, arm, repeat].join('-');
      const candidate = arm === 'candidate', all = meter(candidate ? 100 : 200);
      const unsuccessful = fail && candidate && provider === 'claude' && repeat === 2;
      publicRuns.push({ id, arm, provider, repeat, tokens: { all }, gradeAvailable: true, setupValid: true,
        namedPassed: ['check'], probe: { siblingFolders: 'pass' } });
      if (repeat > 3) continue;
      for (const workload of ['ordinary75', 'median']) {
        ordinaryRows.push({ id, workload, arm, provider, repeat, all, roles: { worker: all }, valid: !unsuccessful,
          checks: unsuccessful ? 0 : 7, defects: 1, unsound: 0, ownTests: !unsuccessful, closed: true, committed: true });
      }
      const controls = { plan: 'passed', release: 'passed', leave: unsuccessful ? 'unexercised' : 'passed' };
      const uncertain = fail && provider === 'codex';
      queueRows.push({ id, arm, provider, repeat, all: meter(candidate ? 100 : 200, uncertain), valid: true, controls,
        reproduced: 1, committedCited: 1, stuck: 0 });
      handoffRows.push({ id, arm, provider, repeat, all, valid: true, pass: !unsuccessful });
    }
  }
  const results = {};
  function input(item, liveRuns, data, pass) {
    const report = { item: 'r3-' + item, pin, liveRuns, ...data, pass };
    results[item] = { report, source: { item: report.item, file: 'test-' + item + '.json', sha256: pin.sha256, blob: 'b'.repeat(40) } };
  }
  const comparisons = providers.flatMap(p => ['ordinary75', 'median'].map(w => ordinary.compare(ordinaryRows, w, p)));
  input('ordinary', 16, { rows: ordinaryRows, comparisons }, comparisons.every(c => c.pass));
  const models = Object.fromEntries(providers.map(p => [p, publicCoding.compare(publicRuns, p)]));
  input('public', 19, { runs: publicRuns, models }, Object.values(models).every(c => c.verdict === 'pass'));
  for (const [item, rows] of [['queue', queueRows], ['handoff', handoffRows]]) {
    const comparisons = providers.map(p => queue.comparison(item, p, rows));
    input(item, 9, { rows, comparisons }, comparisons.every(c => c.pass));
  }
  return results;
}

test('53 measured starts cover ten comparisons while the two eight-pair public release rules remain open', () => {
  const ok = summarize(pin, frozen, unitReports(false));
  assert.equal(ok.decision, 'keep deployed');
  assert.equal(ok.liveRuns, 53);
  assert.equal(ok.plannedRuns, 53);
  assert.equal(ok.omittedPublicTrials.length, 5);
  assert.equal(ok.cases.length, 10);
  assert.equal(ok.freshStarts.length, 6);
  assert.equal(ok.sources.length, 4);
  assert.deepEqual(ok.exceptions, providers.map(provider => ({ provider, workload: 'public', name: 'fullSample', status: 'inconclusive' })));
  const totals = ok.modelTotals.codex;
  assert.deepEqual(totals.candidate, meter((3 + 3 + 7 + 3 + 3) * 100));
  assert.equal(totals.status, 'pass');
  const previous = ok.cases.filter(c => c.rules.previousTokens);
  assert.equal(previous.length, 3);
});

test('each failed or unsettled rule survives pooling and setup failures stay visible', () => {
  const result = summarize(pin, frozen, unitReports(true));
  assert.equal(result.decision, 'keep deployed');
  assert(result.exceptions.some(r => r.provider === 'claude' && r.workload === 'median' && r.name === 'ownTests' && r.status === 'fail'));
  assert(result.exceptions.some(r => r.provider === 'codex' && r.workload === 'queue' && r.name === 'previousTokens' && r.status === 'inconclusive'));
  assert.deepEqual(result.modelTotals.codex.candidate, meter(1900, true));
  assert.equal(result.modelTotals.codex.status, 'inconclusive');
  assert.deepEqual(result.cases.find(c => c.provider === 'claude' && c.workload === 'queue').issues[0].unreached, ['leave']);
});

test('an inconsistent summary, missing earlier ceiling or different pin prevents a decision', () => {
  const a = unitReports(true);
  a.ordinary.report.pass = true;
  assert.throws(() => summarize(pin, frozen, a), /Inconsistent pass flag/);
  a.ordinary.report.pass = false;
  a.public.report.models.claude.rules.tokens = 'inconclusive';
  assert.throws(() => summarize(pin, frozen, a));
  const b = unitReports(false), report = b.ordinary.report;
  const original = unitReports(false);
  original.public.source.item = 'u2-public';
  assert.throws(() => summarize(pin, frozen, original));
  report.rows = report.rows.filter(r => r.arm !== 'previous');
  report.comparisons = providers.flatMap(p => ['ordinary75', 'median'].map(w => ordinary.compare(report.rows, w, p)));
  assert.throws(() => summarize(pin, frozen, b), /Missing earlier candidate limit/);
  report.pin = { ...pin, sha256: 'bad' };
  assert.throws(() => summarize(pin, frozen, b));
});

test('recovery appends one findings section and preserves earlier writing', t => {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'qualification-decision-test-'));
  t.after(() => fs.rmSync(root, { recursive: true, force: true }));
  fs.mkdirSync(path.join(root, 'task_list'));
  const file = path.join(root, 'FINDINGS.md'), prior = '# Earlier results\r\n\r\nThe first result.\r\n';
  fs.writeFileSync(file, prior);
  const part = section(summarize(pin, frozen, unitReports(true)), { path: 'kept-data/example.json' });
  const rename = t.mock.method(fs, 'renameSync', () => { throw Error('Interrupted publication'); });
  assert.throws(() => addFindings(root, part), /Interrupted publication/);
  assert.equal(fs.readFileSync(file, 'utf8'), prior);
  rename.mock.restore();
  addFindings(root, part);
  const first = fs.readFileSync(file, 'utf8');
  assert(first.startsWith(prior));
  assert(first.includes('six on Haiku'));
  assert(first.includes('53 of 53 scheduled new trials'));
  assert(first.includes('previously measured Haiku deployed runs'));
  assert(first.includes('2026-12-08-unified-decision.json'));
  addFindings(root, part);
  assert.equal(fs.readFileSync(file, 'utf8'), first);
  assert.throws(() => addFindings(root, { ...part, text: part.text + ' revised' }), /Existing qualification finding differs/);
  assert.equal(fs.readFileSync(file, 'utf8'), first);
});

test('a committed terminal failure accounts for partial receipts and leaves unmeasured rules unsettled', t => {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'terminal-qualification-test-'));
  t.after(() => fs.rmSync(root, { recursive: true, force: true }));
  const git = (...args) => execFileSync('git', args, { cwd: root, windowsHide: true, stdio: 'pipe' });
  const write = (file, text) => {
    fs.mkdirSync(path.dirname(path.join(root, file)), { recursive: true }); fs.writeFileSync(path.join(root, file), text);
  };
  git('init', '-q'); git('config', 'user.name', 'Unit test'); git('config', 'user.email', 'test@example.invalid');
  git('config', 'core.autocrlf', 'true');
  const id = 'r3-handoff', task = '9', session = 'unit-test', jobFile = 'task_list/queue/' + id + '.md';
  const state = status => '---\nid: ' + id + '\ntitle: Handoff\nrank: 1\nsession: ' + session + '\ntask: ' + task +
    '\nstatus: ' + status + '\nverdict: failed\n---\n';
  write(jobFile, state('taken'));
  assert.equal(terminalGroup(root, 'handoff', pin), null);
  write(jobFile, state('done'));
  const ledger = 'task_list/results.jsonl', done = 'task_list/done/9_example.md';
  const row = { item: id, task, verdict: 'failed', summary: 'The remaining measurements failed.', result: null };
  write(done, '---\nid: "9"\nsession: ' + session + '\nitem: ' + id + '\nstatus: done\n---\n');
  write(ledger, JSON.stringify(row) + '\n');
  const identity = { id: 'handoff-codex-deployed-1', provider: 'codex', arm: 'deployed', workload: 'handoff', repeat: 1 };
  const receipt = JSON.stringify({ ...identity, pin: pin.commit, pinSha256: pin.sha256, lowerBound: false, meter: { tokens: { total: 90 } } });
  const file = 'kept-data/unified-' + pin.commit.slice(0, 12) + '-receipts/' + identity.id + '.receipt.json';
  write(file, receipt);
  write('kept-data/MANIFEST.md', '[](' + file.slice(10) + ') `' + createHash('sha256').update(receipt).digest('hex') + '`\n');
  git('add', '.'); git('commit', '-qm', 'Temporary failure evidence');
  const groups = unitReports(false); groups.handoff = terminalGroup(root, 'handoff', pin);
  const originalDone = fs.readFileSync(path.join(root, done), 'utf8');
  write(done, originalDone.replace(/\r?\n/g, '\r\n'));
  assert.deepEqual(terminalGroup(root, 'handoff', pin), groups.handoff);
  write(done, originalDone);
  const result = summarize(pin, frozen, groups);
  assert.equal(result.decision, 'keep deployed');
  assert.equal(result.liveRuns, 45);
  assert.equal(result.sources.at(-1).summary, row.summary);
  assert.equal(result.sources.at(-1).receipts.length, 1);
  const failed = result.cases.find(c => c.provider === 'codex' && c.workload === 'handoff');
  assert.deepEqual(failed.tokens, { candidate: null, deployed: meter(90, true) });
  assert.equal(failed.rules.completeHandoffs.status, 'fail');
  assert.equal(failed.rules.allTokens.status, 'inconclusive');
  assert(result.modelTotals.claude.candidate.lowerBound);
  write(ledger, '');
  assert.throws(() => terminalGroup(root, 'handoff', pin), /Uncommitted terminal row/);
  write(ledger, JSON.stringify(row) + '\n');
  write('task_list/open/9_example.md', fs.readFileSync(path.join(root, done), 'utf8'));
  assert.throws(() => terminalGroup(root, 'handoff', pin), /Task remains open/);
  fs.unlinkSync(path.join(root, 'task_list/open/9_example.md'));
  git('rm', '--quiet', done); git('commit', '-qm', 'Remove terminal record');
  assert.throws(() => terminalGroup(root, 'handoff', pin), /Missing committed done record/);
});
