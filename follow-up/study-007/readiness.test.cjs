'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const study = require('./coding.cjs');
const fs = require('node:fs');
const path = require('node:path');
const { scratch } = require('./test-scratch.cjs');
const support = require('./campaign.cjs');
const trial = require('./trials.json');

test('only the two new setups spend money on the frozen coding cases', () => {
  const plan = study.schedule(study.frozenProtocol(), trial);
  assert.deepEqual(plan.groups.map(g => g.condition), ['delivery','delivery','ordinary','ordinary','concurrent','concurrent']);
  assert.equal(plan.cases.length, 12);
  assert.equal(new Set(plan.cases).size, 12);
  assert.equal(plan.nominalBudgetUsd, 10.60);
  for (const setup of ['everyday', 'ecc']) {
    assert.equal(plan.cases.filter(id => id.endsWith('-' + setup)).length, 6);
  }
  assert.throws(() => study.schedule(study.frozenProtocol(), { ...trial, budgetCents: 1059 }), /ceiling/);
});

test('matching controls cover every case and every role with complete meters', () => {
  const data = JSON.parse(fs.readFileSync(study.controlFile(), 'utf8'));
  const totals = study.controls(data);
  assert.equal(totals.stock.codingTokens, 3273312);
  assert.equal(totals['deployed-current'].codingTokens, 4396977);
  const example = data.runs.find(r => r.run === 'r1-ordinary-stock');
  example.usage.complete = false;
  assert.throws(() => study.controls(data), /r1-ordinary-stock/);
});

test('release rejects a missing probe, a failed setup, changed inputs and a used campaign ID', t => {
  const root = scratch(t, 'h7-release-');
  const probe = { passed: true, grader: { passed: true }, profiles: ['stock','everyday','ecc'].map(setup => ({ setup, passed: true })) };
  const ready = { id: trial.id, inputDigest: 'a', probe, release: { id: trial.id } };
  const verify = receipt => study.verifyRelease(receipt, 'a', path.join(root, trial.id));
  assert.doesNotThrow(() => verify(ready));
  for (const bad of [null, { ...ready, inputDigest: 'b' }, { ...ready, probe: { passed: false } }]) {
    assert.throws(() => verify(bad));
  }
  fs.mkdirSync(path.join(root, trial.id));
  assert.throws(() => verify(ready), /already exists/);
});

test('a documented native ECC hook failure can release only the six candidate cases', () => {
  const hooks = Array.from({ length: 2 }, () => ({ event: 'SessionStart', outcome: 'error', exit: 66 }));
  const ecc = { setup: 'ecc', passed: false, startup: { hasTranscript: true, hooks },
    checks: { successfulStartupHooks: false, commonStartup: false, plugin: true, zeroObservedUsage: true } };
  const probe = { passed: false, grader: { passed: true }, profiles: [{ setup: 'stock', passed: true }, { setup: 'everyday', passed: true }, ecc] };
  assert.equal(study.selectRelease(probe), trial.candidateOnly.id);
  const plan = study.schedule(study.frozenProtocol(), study.candidateSpec());
  assert.equal(plan.nominalBudgetUsd, 5.30);
  assert.equal(plan.cases.length, 6);
  assert.ok(plan.cases.every(name => name.endsWith('-everyday')));
  for (const changed of [
    { ...probe, grader: { passed: false } }, { ...probe, profiles: probe.profiles.slice(1) },
    { ...probe, profiles: [...probe.profiles.slice(0, 2), { ...ecc, checks: { ...ecc.checks, plugin: false } }] },
    { ...probe, profiles: [...probe.profiles.slice(0, 2), { ...ecc, startup: { hasTranscript: true, hooks: [] } }] },
  ]) assert.throws(() => study.selectRelease(changed));
});

test('the transcript canary and grading directory are outside every worker checkout', t => {
  const tmp = scratch(t, 'h7-layout-');
  const worker = path.join(tmp, 'r1-ordinary-everyday');
  const { log, canary } = support.casePaths(worker);
  assert(fs.statSync(worker).isDirectory());
  assert(fs.statSync(canary).isFile());
  assert(path.relative(worker, log).startsWith('..' + path.sep));
  assert.equal(path.dirname(canary), log);
  assert.throws(() => support.casePaths(worker), /EEXIST/);
});
