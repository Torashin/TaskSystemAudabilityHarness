'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { json, checkout, digest } = require('../drivers/materials.cjs');
const { publicResults, parseProbe, savedBaseline, namedGrade, compare } = require('../public-results.cjs');

test('the eight saved references reproduce the frozen public score and the lower token bound', () => {
  const { runs, names } = savedBaseline();
  assert.equal(names.length, 33);
  assert.equal(runs.reduce((n, r) => n + r.namedPassed.length, 0), 121);
  assert.equal(runs.reduce((n, r) => n + r.tokens.all.tokens, 0), 13361515);
  assert.deepEqual(runs.filter(r => r.tokens.all.lowerBound).map(r => r.repeat), [4]);
  const file = path.join(checkout, 'kept-data/2026-12-07-path-guard-jobs-probe.txt');
  const lines = fs.readFileSync(file, 'utf8').trimEnd().split(/\r?\n/);
  const rejected = [];
  for (let i = 0; i < lines.length; i += 2) {
    const label = lines[i].split(' ')[0];
    const { siblingFolders, worked } = parseProbe(lines.slice(i, i + 2), label);
    if (siblingFolders === 'fail') rejected.push(label);
    if (['dec7-without-2', 'dec7-without-7'].includes(label)) {
      assert.equal(siblingFolders, 'pass');
      assert.equal(worked.results, 'expected');
      assert.equal(worked.jobs, 'other(line=1)');
    }
  }
  assert.deepEqual(rejected, ['dec7-without-1', 'dec7-without-3', 'dec7-without-8']);
});

test('probe records distinguish a folder restriction from an early parser or launch error', () => {
  const example = 'submission example exit=2 results=other jobs=invalid :: SYNTAX_ERROR';
  const one = 'submission one exit=1 :: python: cannot open launch.py';
  assert.equal(parseProbe([example, one]).siblingFolders, 'inconclusive');
  assert.equal(parseProbe([example, 'submission one exit=0 :: ']).siblingFolders, 'pass');
  assert.equal(parseProbe([example, 'submission one exit=1 :: --output must reside within --workspace']).siblingFolders, 'fail');
  assert.throws(() => parseProbe([one]), /Both public probe records/);
  assert.throws(() => parseProbe([one, one]), /Unexpected public probe record/);
  assert.throws(() => parseProbe([example.replace('jobs=invalid', 'jobs=unknown'), one]), /Invalid public probe output/);
});

function liveFixture(provider, arm, repeat, baseline, pin) {
  const id = ['public', provider, arm, repeat].join('-');
  const names = baseline.names, passed = names.slice(0, arm === 'candidate' ? 16 : 12);
  const tests = Object.fromEntries(names.map(name => [name, passed.includes(name) ? 'passed' : 'failed']));
  const tokens = { total: 99 }, complete = true;
  const worker = provider === 'codex'
    ? { startup: { model: 'gpt-6-luna', effort: 'high' }, complete, tokens }
    : { evidence: { model: 'claude-haiku-5-5' }, meter: { 'claude-haiku-5-5': {} } };
  const sessions = [{ processes: ['worker'], complete, tokens }];
  return { id, provider, arm, repeat, workload: 'public', wallSeconds: 720, pin: pin.commit,
    pinSha256: pin.sha256, roles: { worker }, meter: { tokens, sessions }, startupValid: true, lowerBound: false,
    result: { data: { problem: 'dag_execution', checkpoint: 1, promptSha256: baseline.promptSha256 }, grade: {
      total: 33, passed, tests, metrics: { total_tests: 33, passed_tests: passed.length }, sourceSha256: 'a'.repeat(64),
      probe: ['submission example exit=0 results=expected jobs=expected :: ', 'submission one exit=0 :: '] } } };
}

test('19 valid receipts settle the observed checks and leave the original eight-pair release rule inconclusive', t => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'public-report-test-'));
  t.after(() => fs.rmSync(dir, { recursive: true, force: true }));
  const baseline = savedBaseline(), fileName = 'kept-data/2026-12-07-unified-qualification-pin.json';
  const pinFile = path.join(checkout, fileName), pin = { file: fileName, sha256: digest(pinFile), commit: json(pinFile).commit };
  for (const [provider, arm] of [['codex', 'candidate'], ['claude', 'deployed'], ['claude', 'candidate']]) {
    for (let repeat = 1; repeat <= (provider === 'codex' ? 7 : 6); repeat++) {
      const r = liveFixture(provider, arm, repeat, baseline, pin);
      if (provider === 'claude' && arm === 'deployed' && repeat === 1) {
        r.stop = 'wall limit';
        r.lowerBound = true;
      }
      fs.writeFileSync(path.join(dir, r.id + '.receipt.json'), JSON.stringify(r));
    }
  }
  const report = publicResults(dir, pin);
  assert.equal(report.runs.length, 26);
  assert.equal(report.liveRuns, 19);
  assert.equal(report.item, 'r3-public');
  assert.equal(report.verdict, 'inconclusive');
  assert.equal(report.models.codex.matchedVerdict, 'pass');
  assert.equal(report.models.claude.matchedVerdict, 'pass');
  assert.deepEqual(report.models.codex.coverage.omittedTrials, ['public-codex-candidate-8']);
  assert.deepEqual(report.models.claude.coverage.omittedTrials, ['public-claude-deployed-7', 'public-claude-candidate-7',
    'public-claude-deployed-8', 'public-claude-candidate-8']);
  assert.equal(report.models.codex.candidate.namedPassed, 112);
  assert.equal(report.models.codex.deployed.namedPassed, 106);
  assert.equal(report.models.codex.candidate.of, 231);
  assert.equal(report.models.codex.deployed.tokens.tokens, 11495387);
  assert.equal(report.models.codex.deployed.tokens.lowerBound, true);
  assert.equal(report.models.claude.deployed.namedPassed, 72);
  assert.equal(report.models.claude.deployed.tokens.lowerBound, true);
  assert.deepEqual(report.models.claude.deployed.invalidSetups, []);
  const file = path.join(dir, 'public-claude-candidate-1.receipt.json'), r = json(file);
  assert.equal(report.runs.find(row => row.id === r.id).receipt.sha256, digest(file));
  assert.throws(() => namedGrade({ ...r.result.grade, passed: [] }, baseline.names), /pass list/);
  r.stop = 'spend ceiling';
  r.lowerBound = true;
  fs.writeFileSync(file, JSON.stringify(r));
  const spendStop = publicResults(dir, pin).models.claude;
  assert.deepEqual(spendStop.candidate.invalidSetups, [r.id]);
  assert.equal(spendStop.rules.setup, 'inconclusive');
  assert.equal(spendStop.candidate.namedPassed, 96);
  r.result = null;
  r.error = 'missing grade';
  fs.writeFileSync(file, JSON.stringify(r));
  const incomplete = publicResults(dir, pin);
  assert.equal(incomplete.models.claude.candidate.namedPassed, 80);
  assert.deepEqual(incomplete.models.claude.candidate.missingGrades, [r.id]);
  assert.equal(incomplete.models.claude.rules.siblingFolders, 'inconclusive');
  assert.equal(incomplete.models.claude.rules.tokens, 'inconclusive');
  assert.equal(incomplete.pass, false);
  r.pin = '0'.repeat(40);
  fs.writeFileSync(file, JSON.stringify(r));
  assert.throws(() => publicResults(dir, pin), /commit/);
  fs.unlinkSync(file);
  assert.throws(() => publicResults(dir, pin), /ENOENT/);
});

test('a weighted surplus of named checks cannot hide a rejected folder layout or higher token use', () => {
  const make = (arm, i) => ({ id: arm + i, provider: 'claude', repeat: i + 1, arm, setupValid: true,
    gradeAvailable: true, namedPassed: arm === 'candidate' ? ['a', 'b'] : ['a'],
    probe: { siblingFolders: arm === 'candidate' && i === 0 ? 'fail' : 'pass' },
    tokens: { all: { tokens: arm === 'candidate' ? 20 : 10, lowerBound: false } } });
  const rows = ['candidate', 'deployed'].flatMap(arm => Array.from({ length: 6 }, (_, i) => make(arm, i)));
  const result = compare(rows, 'claude');
  assert.deepEqual(result.rules, { setup: 'pass', namedChecks: 'pass', siblingFolders: 'fail', tokens: 'fail', fullSample: 'inconclusive' });
  assert.equal(result.verdict, 'fail');
  assert.throws(() => compare([...rows, make('candidate', 6)], 'claude'), /Incorrect paired/);
});
