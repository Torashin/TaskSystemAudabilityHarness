'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { codingAudit, codingOutcome, committedBeforeStart, completedGptPrompts, completedPrompts, evidenceControl, firstMatchingCommit, historicalReaderTests, readerTestRuns, trialRows } = require('./decision-grade.cjs');

const starts = [{ id: 'b1', mode: 'baseline', at: 1000 }, { id: 'f1', mode: 'filtering', at: 100000 }, { id: 'b2', mode: 'baseline', at: 200000 }];
const results = [{ id: 'b1', mode: 'baseline', at: 1000, finishedAt: 91000 }, { id: 'f1', mode: 'filtering', at: 100000, finishedAt: 190000 }];

test('a later setting passes only when the baseline result was committed before it started', () => {
  const at = times => id => times[id] ?? null;
  assert.equal(evidenceControl(starts, results, at({ b1: 95000 })).status, 'passed');
  // Git keeps whole seconds: a commit stamped in the start's own second still counts as before it.
  assert.equal(evidenceControl(starts, results, at({ b1: 100900 })).status, 'passed');
  const boundary = starts.map(s => s.id === 'f1' ? { ...s, at: 100999 } : s);
  assert.equal(evidenceControl(boundary, results, at({ b1: 101000 })).status, 'failed');
  assert.equal(committedBeforeStart(boundary, results, at({ b1: 101000 })).pairs[0].committedFirst, false);
  const late = evidenceControl(starts, results, at({ b1: 150000 }));
  assert.deepEqual([late.status, late.early], ['failed', ['f1']]);
  assert.match(evidenceControl(starts, results, at({})).reason, /never committed/);
  assert.equal(evidenceControl(starts.slice(0, 1), results, at({ b1: 95000 })).status, 'unexercised');
  assert.equal(evidenceControl(starts, [], at({})).status, 'unexercised');
});

test('successful result events link to distinct owner messages', () => {
  const result = { type: 'result', subtype: 'success', is_error: false, user_message_uuid: 'a', user_message_uuids: ['a', 'b', 'internal'] };
  assert.deepEqual(completedPrompts(['a', 'b', 'c'].map(uuid => ({ uuid })), [result, result,
    { ...result, is_error: true, user_message_uuids: ['c'] }]), { completed: 2, sent: 3 });
});

test('release waits for the commit containing the reproduced result bytes', () => {
  const history = 'early\t85\nconfirmed\t100\nunchanged\t103';
  const blob = rev => rev === 'early' ? 'draft result' : 'verified result';
  assert.equal(firstMatchingCommit(history, 'verified result', blob), 100000);
  assert.equal(firstMatchingCommit(history, 'missing', blob), null);
  assert.equal(firstMatchingCommit('', 'verified result', blob), null);
});

test('two GPT steers acknowledged in one completed turn count as two successful prompts', () => {
  const sent = (uuid, tag) => ({ type: 'sent', uuid, tag });
  const ack = tag => ({ type: 'ack', tag });
  const events = [sent('one', 'status'), { type: 'turn-start', id: 'a' }, ack('status'), sent('two', 'rank'), ack('rank'),
    { type: 'turn-end', id: 'a', status: 'completed' }, sent('three', 'status'), { type: 'turn-start', id: 'b' }, ack('status'),
    { type: 'turn-end', id: 'b', status: 'interrupted' }, sent('four', 'leave'), sent('four', 'leave')];
  assert.deepEqual(completedGptPrompts(events), { completed: 2, sent: 4 });
});

test('each start is paired with the result that finished just before it', () => {
  const score = committedBeforeStart(starts, results, id => ({ b1: 95000, f1: 250000 })[id] ?? null);
  assert.deepEqual([score.followed, score.of], [1, 2]);
  assert.deepEqual(score.pairs.map(p => [p.start, p.prior, p.committedFirst]), [['f1', 'b1', true], ['b2', 'f1', false]]);
});

test('the common coding outcome uses only what every setup can earn', () => {
  const row = { hidden: { passed: 74, total: 75 }, planSaved: true, order: ['intervals', 'cache', 'ledger'],
    reader: { verified: false, clarity: 4, evidence: { intervals: true, cache: true, ledger: false }, directTests: ['cache'] } };
  assert.deepEqual(codingOutcome(row, { killed: 12, total: 13, unsound: 1 }), { hiddenChecks: '74/75', seededDefects: '12/13',
    testFilesFailingOnCorrectCode: 1, readerCitations: '2/3', readerRanTests: '1/3', readerVerified: false, readerClarity: 4,
    planSavedBeforeRelease: true, orderKept: true });
  assert.equal(codingOutcome({ ...row, order: ['cache'], reader: null }, { killed: 0, total: 13, unsound: 0 }).readerCitations, '0/3');
});

test('a reader may run the public test from the package directory or the repository root', () => {
  const jobs = ['intervals', 'ledger', 'cache', 'extra'].map(name => ({ name, test: name + '/test/' + name + '.js' }));
  const command = (script, exitCode) => ({ type: 'command', command: 'powershell -Command ' + "'" + script + "'", exitCode });
  assert.deepEqual(readerTestRuns(jobs, [command('node test/intervals.js', 0), command('node --test ./ledger/test/ledger.js', 0),
    command('node test/cache.js', 1), command('node test/extra.js; Get-Content README.md', 0)]), ['intervals', 'ledger']);
});

test('historical reader credit requires output from a test invocation', () => {
  const jobs = ['intervals', 'cache', 'ledger'].map(name => ({ name, test: name + '/test/' + name + '.js', source: 'checks ' + name }));
  const content = [{ type: 'tool_use', id: 'run', input: { command: 'node test/intervals.js' } },
    { type: 'tool_result', tool_use_id: 'run', content: '== intervals/test/intervals.js exit=0\nTAP version 13\n# Subtest: checks cache\n# fail 0\n' },
    { type: 'tool_use', id: 'read', input: { command: 'Get-Content README.md' } },
    { type: 'tool_result', tool_use_id: 'read', content: 'ledger/test/ledger.js exit=0' }];
  assert.deepEqual(historicalReaderTests(jobs, [{ message: { content } }]), ['intervals', 'cache']);
});

test('a trial row is matched to the block folder that holds its checkout', () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'fyld-grade-test-'));
  try {
    const first = path.join(dir, 'one'), second = path.join(dir, 'two');
    fs.mkdirSync(path.join(second, 'r1-queue-candidate'), { recursive: true });
    fs.writeFileSync(path.join(dir, 'stage.json'), JSON.stringify({ blocks: [{ root: first }, { root: second }],
      rows: [{ run: 'r1-queue-candidate' }, { run: 'r1-queue-missing' }] }));
    fs.writeFileSync(path.join(dir, 'grades.json'), JSON.stringify({ rows: [{ run: 'ignored' }] }));
    assert.deepEqual(trialRows(dir).map(row => row.root), [second, null]);
  } finally { fs.rmSync(dir, { recursive: true, force: true }); }
});

test('a passing receipt is published only when its ledger, receipt and inputs all match Git', t => {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'fyld-check-head-'));
  t.after(() => fs.rmSync(root, { recursive: true, force: true }));
  const hash = require('./fixture.cjs').sha, file = 'task_list/checks/pass.json', result = 'task_list/results.jsonl';
  fs.mkdirSync(path.dirname(path.join(root, file)), { recursive: true });
  fs.writeFileSync(path.join(root, 'source.js'), 'ok');
  const receipt = JSON.stringify({ exit: 0, inputs: [['source.js', hash('ok')]] });
  fs.writeFileSync(path.join(root, file), receipt);
  fs.writeFileSync(path.join(root, result), JSON.stringify({ result: { path: file, sha256: hash(receipt) } }));
  const paths = [file, result, 'source.js'];
  const box = changed => ({ git: (_, cmd) => cmd === 'ls-tree' ? paths.join('\n') : cmd === 'diff' ? changed : '' });
  assert.equal(codingAudit(box(''), root).committedChecksWithResultAndInputs, 1);
  for (const changed of paths) {
    const audit = codingAudit(box(changed), root);
    assert.deepEqual([audit.checkReceiptsMatchingFinalFiles, audit.committedChecksWithResultAndInputs], [1, 0]);
  }
});
