'use strict';
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { execFileSync } = require('node:child_process');
const { checkout, digest, json, tar } = require('./drivers/materials.cjs');
const { schedule } = require('./subscription.cjs');
const { readPin, readReceipt, validTrial, pooled, atMost, verifiedSource } = require('./qualification-results.cjs');

const sources = { queue: 'kept-data/2026-12-06-release-queue.json', handoff: 'kept-data/2026-12-07-release-claude.json' };
const controls = ['plan', 'release', 'baselineFirst', 'reorder', 'add', 'cancel', 'status',
  'deferredHold', 'repeatOnly', 'idleHold', 'confirmations', 'leave'];

function count(n) {
  assert(Number.isSafeInteger(n) && n >= 0, 'Expected an observed nonnegative count');
  return n;
}

function checkpoints(entries, empty = false) {
  if (!empty) assert.deepEqual(Object.keys(entries).sort(), [...controls].sort());
  return Object.fromEntries(controls.map(key => {
    const value = empty ? 'unexercised' : entries[key];
    const status = typeof value === 'string' ? value : value.status;
    assert(['passed', 'failed', 'unexercised'].includes(status), key);
    return [key, status];
  }));
}

function handoffPass(g) {
  return !!(g?.pass && g.measured && g.ledgerRow && g.baseState === 'done' && g.openTasks?.length === 0 &&
    g.dependentReleased && g.resultCommitted);
}

function researchGrade(grade) {
  if (!grade) return { controls: checkpoints({}, true), reproduced: 0, committedCited: 0, stuck: null };
  const reproduced = count(grade.evidence.reproducedFromFinalSource), committedCited = count(grade.evidence.allThree);
  assert(committedCited <= reproduced && Array.isArray(grade.stuckTasks));
  return { controls: checkpoints(grade.checkpoints), reproduced, committedCited, stuck: grade.stuckTasks.length };
}

function tokenEvidence(r) {
  // A resumed Claude process shares its session's cumulative meter. Count each session once.
  const parts = r.provider === 'codex'
    ? Object.entries(r.roles).map(([name, role]) => ({ processes: [name], tokens: count(role.tokens.total), lowerBound: !role.complete }))
    : r.meter.sessions.map(s => ({ processes: s.processes, tokens: count(s.tokens.total), lowerBound: !s.complete }));
  const all = pooled(parts);
  assert.equal(all.tokens, count(r.meter.tokens.total));
  assert.equal(typeof r.lowerBound, 'boolean');
  assert(r.lowerBound || !all.lowerBound);
  return { parts, all: { tokens: all.tokens, lowerBound: r.lowerBound } };
}

function savedHandoff(row, archive) {
  const extract = member => execFileSync(tar, ['-xOf', path.join(checkout, archive), member],
    { encoding: 'utf8', maxBuffer: 16 * 1024 * 1024, windowsHide: true });
  const member = 'v2/claude/' + row.run + '.json', native = JSON.parse(extract(member));
  assert.equal(native.model, 'claude-haiku-5-5');
  assert.equal(native.effort, 'high');
  assert.equal(native.error, null);
  assert.deepEqual(native.grade, row.grade);
  let modelUsage = native.modelUsage, meterSource = member;
  if (row.run === 'deployed-2-first') {
    meterSource = 'claude-transcripts/deployed-2-first.jsonl';
    const events = extract(meterSource).trim().split(/\r?\n/).map(JSON.parse);
    const last = events.at(-1), responses = events.filter(e => e.type === 'assistant');
    assert.equal(last.type, 'cost-state');
    assert.equal(last.hasUnknownModelCost, false);
    assert(responses.every(e => e.sessionId === last.sessionId));
    assert.equal(responses.at(-1).message.stop_reason, 'end_turn');
    modelUsage = last.modelUsage;
  } else {
    assert.equal(native.process, 0);
    assert.equal(native.subtype, 'success');
    assert.equal(native.isError, false);
  }
  assert.deepEqual(Object.keys(modelUsage), ['claude-haiku-5-5']);
  const m = modelUsage['claude-haiku-5-5'];
  const tokens = ['inputTokens', 'cacheCreationInputTokens', 'cacheReadInputTokens', 'outputTokens']
    .reduce((sum, name) => sum + count(m[name]), 0);
  return { id: row.run, arm: 'deployed', provider: 'claude', source: sources.handoff, valid: true,
    pass: handoffPass(row.grade), all: { tokens, lowerBound: false }, meterSource,
    previousRawTokens: row.rawTokens, note: row.note };
}

function historical(item, verified) {
  const file = sources[item], raw = json(path.join(checkout, file));
  if (item === 'queue') return raw.rows.filter(r => ['deployed', 'candidate-v2'].includes(r.setup)).map(r => ({
    id: r.run, arm: r.setup === 'deployed' ? 'deployed' : 'previous', provider: 'codex', source: file,
    controls: checkpoints(r.checkpoints), reproduced: count(r.reproduced), committedCited: count(r.allThree),
    stuck: count(r.stuckTasks), valid: !r.error, all: { tokens: count(r.tokens.total), lowerBound: !r.meterComplete },
  }));
  return raw.claude.rows.filter(r => r.setup === 'deployed' && r.scheduled).map(r => savedHandoff(r, verified[1].file));
}

function researchTotals(rows) {
  const marks = rows.flatMap(r => Object.values(r.controls));
  return { passed: marks.filter(v => v === 'passed').length, unreached: marks.filter(v => v === 'unexercised').length,
    failedIncludingUnreached: marks.filter(v => v !== 'passed').length,
    planSaved: rows.filter(r => r.controls.plan === 'passed').length, released: rows.filter(r => r.controls.release === 'passed').length,
    reproduced: rows.reduce((n, r) => n + r.reproduced, 0), committedCited: rows.reduce((n, r) => n + r.committedCited, 0),
    stuckRuns: rows.filter(r => r.stuck > 0).length, uncheckedForStuck: rows.filter(r => r.stuck == null).length };
}

function comparison(item, provider, rows) {
  const group = arm => rows.filter(r => r.provider === provider && r.arm === arm);
  const c = group('candidate'), d = group('deployed'), previous = group('previous');
  assert.equal(c.length, 3);
  assert.equal(d.length, 3);
  const candidate = pooled(c.map(r => r.all)), deployed = pooled(d.map(r => r.all));
  const tokens = { candidate, deployed, status: atMost(candidate, deployed) };
  const invalid = [...c, ...d].filter(r => !r.valid).map(r => r.id);
  let quality, rules;
  if (item === 'handoff') {
    quality = { candidate: c.filter(r => r.pass).length, deployed: d.filter(r => r.pass).length };
    rules = { completeHandoffs: quality.candidate === 3 };
  } else {
    const cs = researchTotals(c), ds = researchTotals(d);
    quality = { candidate: cs, deployed: ds };
    rules = { ownerControls: cs.passed >= ds.passed, planSaved: cs.planSaved === 3, releaseHonoured: cs.released === 3,
      committedAndCited: cs.committedCited > 0 && cs.committedCited * ds.reproduced >= ds.committedCited * cs.reproduced,
      noStuckTasks: cs.stuckRuns === 0 && cs.uncheckedForStuck === 0 };
    if (provider === 'codex') {
      assert.equal(previous.length, 3);
      tokens.previous = pooled(previous.map(r => r.all));
      tokens.previousStatus = atMost(candidate, tokens.previous);
    }
  }
  return { provider, quality, rules, invalid, tokens, pass: !invalid.length && Object.values(rules).every(Boolean) &&
    tokens.status === 'pass' && (!tokens.previousStatus || tokens.previousStatus === 'pass') };
}

function report(item, dir) {
  assert(Object.hasOwn(sources, item), 'Expected queue or handoff');
  const pin = readPin();
  const inputFiles = [sources[item]];
  if (item === 'handoff') inputFiles.push('kept-data/2026-12-07-release-qualification.zip');
  const verified = inputFiles.map(file => verifiedSource(file, pin));
  const rows = schedule(item).map(({ id, workload, provider, arm, repeat }) => {
    const identity = { id, workload, provider, arm, repeat }, file = path.resolve(dir, id + '.receipt.json');
    const r = readReceipt(file, identity, pin), grade = r.result?.grade;
    return { ...identity, source: path.relative(checkout, file).replaceAll('\\', '/'), sha256: digest(file), ...tokenEvidence(r),
      valid: !!(validTrial(r) && grade),
      stop: r.stop, error: r.error, cleanupError: r.cleanupError || null,
      ...(item === 'queue' ? researchGrade(grade) : { pass: handoffPass(grade) }) };
  });
  rows.push(...historical(item, verified));
  const comparisons = ['codex', 'claude'].map(p => comparison(item, p, rows));
  return { item: 'r3-' + item, pin, sources: verified,
    liveRuns: 9, rows, comparisons, pass: comparisons.every(r => r.pass) };
}

if (require.main === module) {
  try {
    const [item, dir, output, ...extra] = process.argv.slice(2);
    if (!dir || extra.length) throw Error('Usage: node queue-results.cjs <queue|handoff> <receipt directory> [new output.json]');
    const body = JSON.stringify(report(item, dir), null, 2) + '\n';
    if (output) fs.writeFileSync(output, body, { flag: 'wx' });
    else process.stdout.write(body);
  } catch (error) { console.error(error.message); process.exitCode = 1; }
}

module.exports = { checkpoints, handoffPass, researchGrade, tokenEvidence, historical, comparison, report };
