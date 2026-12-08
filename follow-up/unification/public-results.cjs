'use strict';
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { execFileSync } = require('node:child_process');
const { checkout, digest, json, tar } = require('./drivers/materials.cjs');
const { schedule } = require('./subscription.cjs');
const { readPin, readReceipt, verifiedSource, validTrial, tokensByRole, pooled, atMost } = require('./qualification-results.cjs');

const kept = path.join(checkout, 'kept-data');
const archive = path.join(kept, '2026-12-07-release-qualification.zip');
const summary = path.join(kept, '2026-12-07-release-coding-follow-up.json');
const historicalProbe = path.join(kept, '2026-12-07-path-guard-jobs-probe.txt');
const repeats = Array.from({ length: 8 }, (_, i) => i + 1);
const matchedCount = { codex: 7, claude: 6 };
const source = file => ({ file: path.relative(checkout, file).replaceAll('\\', '/'), sha256: digest(file) });
const archived = member => JSON.parse(execFileSync(tar, ['-xOf', archive, member], { encoding: 'utf8' }));

function parseProbe(lines, label = 'submission') {
  assert.equal(lines.length, 2, 'Both public probe records are required');
  const suffix = (line, which) => {
    const prefix = label + ' ' + which + ' ';
    assert.ok(line.startsWith(prefix), 'Unexpected public probe record: ' + line);
    return line.slice(prefix.length);
  };
  const example = /^exit=(\d+) results=(expected|other) jobs=(expected|missing|invalid|other\((?:line|records)=\d+\)) :: ?(.*)$/.exec(suffix(lines[0], 'example'));
  const one = /^exit=(\d+) :: ?(.*)$/.exec(suffix(lines[1], 'one'));
  assert.ok(example && one, 'Invalid public probe output');
  const worked = { exit: Number(example[1]), results: example[2], jobs: example[3], diagnostic: example[4] };
  const minimal = { exit: Number(one[1]), diagnostic: one[2] };
  const restriction = message => /workspace/i.test(message) && /escap|outside|within|inside|under|beneath|relative to|subdirector|descendant/i.test(message);
  // The one-task probe contains no relative output field. Its path error isolates the two CLI folders.
  const rejected = minimal.exit !== 0 && restriction(minimal.diagnostic) ||
    worked.exit !== 0 && /--output\b/i.test(worked.diagnostic) && restriction(worked.diagnostic);
  const siblingFolders = rejected ? 'fail' : minimal.exit === 0 || worked.exit === 0 ? 'pass' : 'inconclusive';
  return { worked, minimal, siblingFolders };
}

function namedGrade(grade, names) {
  assert.equal(grade.total, 33);
  assert.deepEqual(Object.keys(grade.tests).sort(), names, 'Public checkpoint test names differ');
  assert.ok(Object.values(grade.tests).every(status => ['passed', 'failed', 'skipped'].includes(status)));
  const passed = names.filter(name => grade.tests[name] === 'passed');
  assert.deepEqual([...grade.passed].sort(), passed, 'Public pass list disagrees with named checks');
  assert.equal(grade.metrics.total_tests, 33);
  assert.equal(grade.metrics.passed_tests, passed.length);
  assert.match(grade.sourceSha256, /^[a-f0-9]{64}$/);
  return { namedPassed: passed, sourceSha256: grade.sourceSha256 };
}

function savedBaseline() {
  const rows = json(summary).publicCoding.rows.filter(r => r.setup === 'deployed');
  assert.deepEqual(rows.map(r => r.repeat).sort((a, b) => a - b), repeats);
  const lines = fs.readFileSync(historicalProbe, 'utf8').split(/\r?\n/);
  const names = Object.keys(archived('v2/grade-dag-deployed-1.json').tests).sort();
  assert.equal(names.length, 33);
  let promptSha256;
  const runs = rows.map(row => {
    const label = 'dec7-deployed-' + row.repeat, id = 'dag-deployed-' + row.repeat;
    const receiptMember = 'v2/' + id + '.json', gradeMember = 'v2/grade-' + id + '.json';
    const receipt = archived(receiptMember), grade = archived(gradeMember);
    assert.equal(receipt.run, id);
    assert.equal(row.run, id);
    assert.equal(row.graderValid && grade.valid, true);
    assert.deepEqual(Object.keys(receipt.roles), ['worker']);
    assert.equal(receipt.roles.worker.model, 'gpt-6-luna');
    assert.equal(receipt.roles.worker.effort, 'high');
    assert.equal(row.rawTokens, receipt.roles.worker.tokens.total);
    assert.equal(receipt.tokens.total, row.rawTokens);
    assert.equal(row.meterComplete, receipt.meterComplete && receipt.requestMeterComplete);
    promptSha256 ??= receipt.data.promptSha256;
    assert.match(promptSha256, /^[a-f0-9]{64}$/);
    assert.equal(receipt.data.promptSha256, promptSha256);
    const gradeResult = namedGrade({ total: row.of, passed: row.namedPassed, tests: grade.tests,
      metrics: grade.metrics, sourceSha256: grade.snapshotSha256 }, names);
    assert.equal(row.passed, gradeResult.namedPassed.length);
    const worker = { tokens: row.rawTokens, lowerBound: !row.meterComplete };
    return { id, provider: 'codex', arm: 'deployed', repeat: row.repeat, receiptMember, gradeMember,
      setupValid: true, stop: row.stop, error: row.error, ...gradeResult, gradeAvailable: true,
      probe: parseProbe(lines.filter(line => line.startsWith(label + ' ')), label), tokens: { roles: { worker }, all: worker } };
  });
  assert.equal(runs.reduce((n, r) => n + r.namedPassed.length, 0), 121);
  return { runs, names, promptSha256 };
}

function newRun(dir, provider, arm, repeat, pin, baseline) {
  const workload = 'public', id = [workload, provider, arm, repeat].join('-');
  const file = path.join(dir, id + '.receipt.json');
  const receipt = readReceipt(file, { id, provider, arm, workload, repeat }, pin);
  assert.equal(receipt.wallSeconds, 720);
  const grade = receipt.result?.grade;
  if (grade) {
    assert.equal(receipt.result.data.problem, 'dag_execution');
    assert.equal(receipt.result.data.checkpoint, 1);
    assert.equal(receipt.result.data.promptSha256, baseline.promptSha256);
  }
  return { id, provider, arm, repeat, receipt: source(file), stop: receipt.stop, error: receipt.error,
    setupValid: validTrial(receipt),
    cleanupError: receipt.cleanupError || null,
    gradeAvailable: Boolean(grade), ...(grade ? namedGrade(grade, baseline.names) : { namedPassed: [], sourceSha256: null }),
    probe: grade ? parseProbe(grade.probe) : null, tokens: tokensByRole(receipt, ['worker']) };
}

function verdict(statuses) {
  if (statuses.includes('fail')) return 'fail';
  return statuses.every(status => status === 'pass') ? 'pass' : 'inconclusive';
}

function sample(provider) {
  const comparedRepeats = repeats.slice(0, matchedCount[provider]);
  const newArms = provider === 'codex' ? ['candidate'] : ['deployed', 'candidate'];
  const omittedTrials = repeats.slice(comparedRepeats.length).flatMap(repeat =>
    newArms.map(arm => ['public', provider, arm, repeat].join('-')));
  return { comparedRepeats, requiredPairs: repeats.length, omittedTrials };
}

function compare(runs, provider) {
  const coverage = sample(provider);
  function arm(name) {
    const rows = runs.filter(row => row.provider === provider && row.arm === name);
    assert.deepEqual(rows.map(r => r.repeat).sort((a, b) => a - b), coverage.comparedRepeats,
      'Incorrect paired ' + provider + ' ' + name + ' public repeats');
    return { namedPassed: rows.reduce((n, row) => n + row.namedPassed.length, 0), of: rows.length * 33,
      missingGrades: rows.filter(row => !row.gradeAvailable).map(row => row.id),
      invalidSetups: rows.filter(row => !row.setupValid).map(row => row.id),
      siblingFolders: verdict(rows.map(row => row.probe?.siblingFolders ?? 'inconclusive')),
      tokens: pooled(rows.map(row => row.tokens.all)) };
  }
  const candidate = arm('candidate'), deployed = arm('deployed');
  const namedChecks = candidate.namedPassed < deployed.namedPassed ? 'fail' :
    deployed.missingGrades.length ? 'inconclusive' : 'pass';
  const rules = { setup: candidate.invalidSetups.length || deployed.invalidSetups.length ? 'inconclusive' : 'pass',
    namedChecks, siblingFolders: candidate.siblingFolders, tokens: atMost(candidate.tokens, deployed.tokens) };
  const matchedVerdict = verdict(Object.values(rules));
  rules.fullSample = coverage.comparedRepeats.length === coverage.requiredPairs ? 'pass' : 'inconclusive';
  return { candidate, deployed, coverage, matchedVerdict, rules, verdict: verdict(Object.values(rules)) };
}

function publicResults(dir, pin = readPin()) {
  const historicalSources = [archive, summary, historicalProbe].map(file =>
    verifiedSource(path.relative(checkout, file).replaceAll('\\', '/'), pin));
  const baseline = savedBaseline(), matched = sample('codex').comparedRepeats;
  const runs = baseline.runs.filter(r => matched.includes(r.repeat));
  const trials = schedule('public');
  for (const { provider, arm, repeat } of trials) runs.push(newRun(dir, provider, arm, repeat, pin, baseline));
  const models = { codex: compare(runs, 'codex'), claude: compare(runs, 'claude') };
  const outcome = verdict(Object.values(models).map(model => model.verdict));
  return { item: 'r3-public', pin, problem: 'dag_execution', checkpoint: 1, liveRuns: trials.length,
    promptSha256: baseline.promptSha256, namedChecks: baseline.names, historicalSources,
    runs, models, verdict: outcome, pass: outcome === 'pass' };
}

if (require.main === module) {
  try {
    const [dir, out, ...extra] = process.argv.slice(2);
    if (!dir || extra.length) throw Error('Usage: node public-results.cjs <receipt-directory> [new-output.json]');
    const text = JSON.stringify(publicResults(path.resolve(dir)), null, 2) + '\n';
    if (out) fs.writeFileSync(out, text, { flag: 'wx' });
    else process.stdout.write(text);
  } catch (error) { console.error(error.message); process.exitCode = 1; }
}
module.exports = { publicResults, savedBaseline, parseProbe, namedGrade, compare, sample };
