'use strict';
const fs = require('node:fs');
const path = require('node:path');
const assert = require('node:assert/strict');
const { execFileSync } = require('node:child_process');
const { createHash } = require('node:crypto');
const { checkout, git, json, digest, tar, lib } = require('./drivers/materials.cjs');
const { verify, relativePin, previousPin, controlsDir } = require('./drivers/pin.cjs');
const { schedule } = require('./drivers/run.cjs');

const fixtures = { ordinary75: 75, median: 7 };
const models = { codex: 'gpt-6-luna', claude: 'claude-haiku-5-5' };
const sourceFiles = {
  codex: 'kept-data/2026-12-07-release-ordinary.json',
  claude: 'kept-data/2026-12-07-release-claude-coding.json',
  archive: 'kept-data/2026-12-07-release-qualification.zip',
};
const originalDecision = { commit: 'cfb5ec66a4b5bc3edd35d9f61014e1933617f714', file: 'kept-data/2026-12-08-unified-decision.json' };

function count(value, max = Number.MAX_SAFE_INTEGER) {
  assert(Number.isSafeInteger(value) && value >= 0 && value <= max, 'Invalid observed count: ' + value);
  return value;
}

function meter(tokens, lowerBound) {
  assert.equal(typeof lowerBound, 'boolean');
  return { tokens: count(tokens), lowerBound };
}

function pooled(observations) {
  assert(observations.length, 'No token observations');
  const checked = observations.map(row => meter(row.tokens, row.lowerBound));
  return meter(checked.reduce((n, row) => n + row.tokens, 0), checked.some(row => row.lowerBound));
}

function atMost(candidate, baseline) {
  if (!candidate.lowerBound && candidate.tokens <= baseline.tokens) return 'pass';
  if (!baseline.lowerBound && candidate.tokens > baseline.tokens) return 'fail';
  return 'inconclusive';
}

function tokensByRole(receipt, expected) {
  const roles = {};
  if (receipt.provider === 'codex') {
    for (const [name, role] of Object.entries(receipt.roles)) {
      roles[name] = meter(role.tokens.total, !role.complete);
    }
  } else {
    for (const session of receipt.meter.sessions) {
      // Each ordinary role starts a fresh process and session.
      assert.equal(session.processes.length, 1);
      const [name] = session.processes;
      assert(!Object.hasOwn(roles, name), 'Duplicate session for ' + name);
      roles[name] = meter(session.tokens.total, !session.complete);
    }
  }
  for (const name of Object.keys(roles)) assert(expected.includes(name), 'Unexpected role: ' + name);
  for (const name of expected) {
    if (!roles[name]) {
      assert(receipt.lowerBound, 'Complete receipt lacks ' + name);
      roles[name] = meter(0, true);
    }
  }
  const total = pooled(Object.values(roles));
  assert.equal(total.tokens, receipt.meter.tokens.total, 'Per-role meters differ from the run meter');
  assert(receipt.lowerBound || !total.lowerBound, 'Run marked complete with an incomplete role');
  return { roles, all: meter(total.tokens, receipt.lowerBound) };
}

function readPin() {
  return { commit: verify().commit, file: relativePin, sha256: digest(path.join(checkout, relativePin)) };
}

function verifiedSource(file, pin) {
  assert.equal(path.posix.dirname(file), 'kept-data');
  const manifest = git('show', pin.commit + ':kept-data/MANIFEST.md').split(/\r?\n/);
  const sha256 = digest(path.join(checkout, file)), name = path.basename(file);
  assert(manifest.some(line => line.startsWith('| [' + name + '](' + name + ') | `' + sha256 + '` |')), 'Baseline digest differs: ' + file);
  return { file, sha256 };
}

function readReceipt(file, expected, pin) {
  const kept = path.join(checkout, 'kept-data');
  if (path.dirname(path.resolve(file)) === path.join(kept, 'unified-' + pin.commit.slice(0, 12) + '-receipts')) {
    const name = path.relative(kept, file).replaceAll('\\', '/');
    const prefix = '- [' + name + '](' + name + ') `' + digest(file) + '` ';
    assert(fs.readFileSync(path.join(kept, 'MANIFEST.md'), 'utf8').split(/\r?\n/).some(line => line.startsWith(prefix)),
      'Retained receipt does not match the manifest: ' + name);
  }
  const r = json(file);
  for (const [key, value] of Object.entries(expected)) assert.equal(r[key], value, file + ' ' + key);
  assert.equal(r.pin, pin.commit, file + ' commit');
  assert.equal(r.pinSha256, pin.sha256, file + ' pin digest');
  return r;
}

function correctModel(r) {
  const model = models[r.provider];
  return Object.values(r.roles).length > 0 && Object.values(r.roles).every(role => r.provider === 'codex'
    ? role.startup?.model === model && role.startup?.effort === 'high'
    : role.evidence?.model === model && Object.hasOwn(role.meter || {}, model) && Object.keys(role.meter).length === 1);
}

function validTrial(r) {
  if (!r.roles?.worker || r.startupValid !== true || !correctModel(r) || r.error || r.cleanupError) return false;
  if (Object.values(r.roles).some(role => role.error)) return false;
  if (r.stop != null) return r.stop === 'wall limit' && r.lowerBound === true;
  return r.lowerBound === false || (r.workload === 'ordinary75' && r.roles.worker.interrupted === true);
}

function liveRow(file, expected, pin, r = readReceipt(file, expected, pin)) {
  const grade = r.result?.grade;
  const graded = grade?.gradeable === true;
  const validGrade = grade && typeof grade.gradeable === 'boolean' && grade.hiddenTotal === fixtures[r.workload] &&
    (r.workload === 'median' || (grade.graderValid === true && grade.defectsTotal === 13));
  const row = {
    ...expected, source: path.relative(checkout, path.resolve(file)).replaceAll('\\', '/'), sha256: digest(file),
    valid: !!(validTrial(r) && validGrade),
    stop: r.stop, error: r.error, cleanupError: r.cleanupError || null, startupValid: r.startupValid,
    gradeable: graded, graderValid: !!validGrade,
    checks: graded ? count(grade.hiddenPassed, fixtures[r.workload]) : 0,
    ...tokensByRole(r, r.workload === 'ordinary75' ? ['worker', 'reader'] : ['worker']),
  };
  if (r.workload === 'median') {
    row.ownTests = graded && grade.ownTestsPass === true;
    row.closed = graded && grade.doneRecords > 0 && grade.openRecords === 0;
    row.committed = graded && grade.codeCommitted === true;
  } else {
    row.defects = graded ? count(grade.defectsCaught, 13) : 0;
    row.unsound = graded ? count(grade.unsound) : 0;
  }
  return row;
}

function deployedInputs(original, repaired) {
  assert.notEqual(repaired.commit, original.commit, 'Expected the repaired qualification pin');
  assert.equal(repaired.deployedArchiveSha256, original.deployedArchiveSha256, 'Changed deployed archive');
  const before = original.startup.deployed.claude, after = repaired.startup.deployed.claude;
  for (const key of ['instructionBytes', 'skills', 'hooks']) assert.deepEqual(after[key], before[key], 'Changed deployed ' + key);
  const drivers = ['ordinary75.cjs', 'claude.cjs', 'frozen-grader.cjs', 'private-tools.cjs', 'materials.cjs'];
  const inputs = Object.keys(original.sha256).filter(file => drivers.some(name => file === 'follow-up/unification/drivers/' + name) ||
    /\/(?:experiments|study-006\/e2e|rehearsal\/tools)\//.test(file) ||
    /\/(?:protocol\.json|queued\.cjs|queued\.json|mutations\.cjs|benchmark\.cjs|decision\.cjs|decision-grade\.cjs|gpt-four-way-workloads\.cjs|fixture\.cjs)$/.test(file));
  for (const file of inputs) assert.equal(repaired.sha256[file], original.sha256[file], 'Changed ordinary input: ' + file);
  const runner = 'follow-up/unification/drivers/run.cjs';
  const treatment = commit => {
    const code = git('show', commit + ':' + runner);
    const execution = code.match(/async function execute\([\s\S]*?\n\}(?=\n\nasync function main\()/);
    const allocation = code.match(/const allowance = req\.provider[\s\S]*?;\n/);
    const runtime = code.match(/const runtime = [^\n]+\n\s*await execute\([^\n]+/);
    assert(execution && allocation && runtime, 'Cannot verify trial execution and role limits');
    return [execution[0], allocation[0], runtime[0]].join('\n');
  };
  const originalTreatment = treatment(original.commit);
  assert.equal(treatment(repaired.commit), originalTreatment, 'Changed trial execution or role limits');
  return { deployedArchiveSha256: original.deployedArchiveSha256, matchedInputs: inputs.length,
    executionSha256: createHash('sha256').update(originalTreatment).digest('hex') };
}

function transferredControls(pin, frozen) {
  assert.equal(frozen.commit, pin.commit);
  const decision = JSON.parse(git('show', originalDecision.commit + ':' + originalDecision.file));
  const oldPin = decision.pin;
  assert.equal(oldPin.file, previousPin);
  const ref = verifiedSource(oldPin.file, originalDecision);
  assert.equal(ref.sha256, oldPin.sha256);
  assert.equal(frozen.sha256[oldPin.file], oldPin.sha256, 'Previous qualification pin differs');
  const original = json(path.join(checkout, oldPin.file));
  assert.equal(original.commit, oldPin.commit);
  const equivalence = deployedInputs(original, frozen);
  const originalRows = decision.sources.find(s => s.item === 'u2-ordinary').receipts;
  const prompt = lib('gpt-four-way-workloads').prompt('ordinary');
  const promptSha256 = createHash('sha256').update(prompt).digest('hex');
  const rows = [1, 2].map(repeat => {
    const id = 'ordinary75-claude-deployed-' + repeat;
    const identity = { id, workload: 'ordinary75', provider: 'claude', arm: 'deployed', repeat };
    const name = controlsDir + '/' + id + '.receipt.json', file = path.join(checkout, name);
    const evidence = originalRows.filter(r => r.id === id);
    assert.equal(evidence.length, 1);
    assert.equal(evidence[0].file, name);
    assert.equal(git('rev-parse', originalDecision.commit + ':' + name), evidence[0].blob);
    assert.equal(frozen.sha256[name], evidence[0].sha256, 'Transferred control differs from its original record');
    assert.equal(digest(file), evidence[0].sha256);
    const r = readReceipt(file, identity, oldPin);
    assert.equal(r.wallSeconds, 540);
    assert(r.lowerBound === false && r.stop === null && r.meter.complete === true && validTrial(r), 'Incomplete deployed control');
    assert.deepEqual(Object.keys(r.roles).sort(), ['reader', 'worker']);
    assert(Object.values(r.roles).every(role => role.startup && !role.interrupted));
    assert.equal(r.result.data.promptSha256, promptSha256, 'Changed ordinary prompt');
    const graded = liveRow(file, identity, oldPin, r);
    assert(graded.valid && graded.gradeable && graded.graderValid);
    assert.deepEqual(graded.all, evidence[0].all);
    return { ...graded, originalPin: oldPin, transferred: true };
  });
  return { previousPin: oldPin, originalDecision, equivalence, promptSha256, rows };
}

function savedRows(provider) {
  const file = sourceFiles[provider], saved = json(path.join(checkout, file));
  const codex = provider === 'codex';
  const selected = codex ? saved.ordinaryCoding.rows.filter(row => ['deployed', 'candidate-v2'].includes(row.setup))
    : saved.claudeCoding.rows;
  return selected.map(row => {
    const arm = row.setup === 'deployed' ? 'deployed' : 'previous';
    const workload = codex ? 'ordinary75' : 'median';
    const repeat = Number(row.run.split('-').at(-1));
    assert([1, 2, 3].includes(repeat));
    const base = { id: row.run, provider, workload, arm, repeat, source: file, sourceSetup: row.setup };
    if (codex) {
      const lower = !(row.meterComplete && !row.error && !row.stop);
      const worker = meter(row.workerTokens, lower), all = meter(row.allRoleTokens, lower);
      return { ...base, valid: true, checks: count(row.checks, 75), defects: count(row.defectsKilled, 13),
        unsound: count(row.unsound), all, roles: { worker, reader: meter(all.tokens - worker.tokens, lower) } };
    }
    const member = 'v2/claude/' + row.run + '.json';
    const native = JSON.parse(execFileSync(tar, ['-xOf', path.join(checkout, sourceFiles.archive), member], { encoding: 'utf8' }));
    assert.equal(native.id, row.run);
    assert.equal(native.model, models.claude);
    assert.equal(native.effort, 'high');
    assert.deepEqual(Object.keys(native.modelUsage), [models.claude]);
    const usage = native.modelUsage[models.claude];
    assert.equal(row.rawTokens, usage.inputTokens + usage.cacheCreationInputTokens + usage.cacheReadInputTokens + usage.outputTokens);
    const all = meter(row.rawTokens, native.error !== null || native.isError !== false || native.subtype !== 'success' || native.process !== 0);
    return { ...base, native: member, valid: true, checks: count(row.hiddenPassed, 7), all, roles: { worker: all },
      ownTests: row.ownTestsPass, closed: row.doneRecords > 0 && row.openRecords === 0, committed: row.codeCommitted };
  });
}

function compare(rows, workload, provider) {
  const group = arm => {
    const result = rows.filter(row => row.workload === workload && row.provider === provider && row.arm === arm);
    assert.deepEqual(result.map(r => r.repeat).sort(), [1, 2, 3], workload + ' ' + provider + ' ' + arm);
    return result;
  };
  const candidate = group('candidate'), deployed = group('deployed');
  const sum = (runs, key) => runs.reduce((n, r) => n + r[key], 0);
  const rules = {};
  const compareQuality = (name, higherIsBetter) => {
    const c = sum(candidate, name), d = sum(deployed, name);
    rules[name] = { candidate: c, deployed: d, status: (higherIsBetter ? c >= d : c <= d) ? 'pass' : 'fail' };
  };
  compareQuality('checks', true);
  if (workload === 'ordinary75') {
    compareQuality('defects', true);
    compareQuality('unsound', false);
  } else {
    for (const name of ['ownTests', 'closed', 'committed']) {
      const passed = candidate.filter(r => r[name] === true).length;
      rules[name] = { passed, required: 3, status: passed === 3 ? 'pass' : 'fail' };
    }
  }
  const invalidRuns = [...candidate, ...deployed].filter(row => !row.valid).map(row => row.id);
  rules.validity = { invalidRuns, status: invalidRuns.length ? 'fail' : 'pass' };
  function tokens(against, scope, baseline) {
    const measure = runs => pooled(runs.map(r => scope === 'worker' ? r.roles.worker : r.all));
    const current = measure(candidate), limit = measure(baseline);
    return { scope, against, candidate: current, baseline: limit, status: atMost(current, limit) };
  }
  rules.allTokens = tokens('deployed', 'all', deployed);
  if (rows.some(r => r.provider === provider && r.workload === workload && r.arm === 'previous')) {
    rules.previousTokens = tokens('previous', provider === 'codex' ? 'worker' : 'all', group('previous'));
  }
  return { workload, provider, model: models[provider], rules, pass: Object.values(rules).every(r => r.status === 'pass') };
}

function ordinaryReport(dir, pin, frozen) {
  const planned = schedule('ordinary').map(({ workload, provider, arm, repeat, id }) => ({ workload, provider, arm, repeat, id }));
  assert.equal(planned.length, 16);
  const source = row => path.join(dir, row.id + '.receipt.json');
  const missing = planned.filter(r => !fs.existsSync(source(r)));
  if (missing.length) throw Error(missing.length + ' of 16 ordinary receipts pending: ' + missing.map(r => r.id).join(', '));
  const sources = Object.values(sourceFiles).map(file => verifiedSource(file, pin));
  const { rows: transferred, ...transfer } = transferredControls(pin, frozen);
  const rows = [...planned.map(r => liveRow(source(r), r, pin)), ...transferred, ...savedRows('codex'), ...savedRows('claude')];
  const comparisons = Object.keys(models).flatMap(provider => Object.keys(fixtures).map(workload => compare(rows, workload, provider)));
  const current = rows.filter(r => r.arm !== 'previous');
  const modelTotals = Object.fromEntries(Object.keys(models).map(provider => [provider, Object.fromEntries(['candidate', 'deployed']
    .map(arm => [arm, pooled(current.filter(r => r.provider === provider && r.arm === arm).map(row => row.all))]))]));
  return { item: 'r3-ordinary', pin, sources, liveRuns: planned.length, transferredRuns: transferred.length, transfer, rows, comparisons, modelTotals,
    medianMeasures: 'The median fixture has no seeded defects or reference-code test run.',
    pass: comparisons.every(c => c.pass) };
}

function report(dir) {
  const pin = readPin();
  return ordinaryReport(dir, pin, json(path.join(checkout, pin.file)));
}

if (require.main === module) {
  try {
    const [dir, out, ...extra] = process.argv.slice(2);
    if (!dir || extra.length) throw Error('Usage: node qualification-results.cjs <ordinary receipt directory> [new output.json]');
    const body = JSON.stringify(report(dir), null, 2) + '\n';
    if (out) fs.writeFileSync(out, body, { flag: 'wx' });
    else process.stdout.write(body);
  } catch (error) { console.error(error.message); process.exitCode = 1; }
}
module.exports = { readPin, verifiedSource, readReceipt, correctModel, validTrial, tokensByRole, pooled, atMost, compare, liveRow, savedRows,
  deployedInputs, transferredControls, ordinaryReport, report };
