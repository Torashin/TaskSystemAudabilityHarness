'use strict';
const fs = require('node:fs');
const path = require('node:path');
const assert = require('node:assert/strict');
const { createHash } = require('node:crypto');
const { checkout, project, history, git, json, digest, lib } = require('./materials.cjs');

const relativePin = 'kept-data/2026-12-08-repaired-qualification-pin-v2.json';
const previousPin = 'kept-data/2026-12-07-unified-qualification-pin.json';
const controlsDir = 'kept-data/unified-0c9b07ef38d8-receipts';
const benchmark = path.join(project, 'private/claude-day-benchmark');
function files(root, descend = true, accept = () => true) {
  return fs.readdirSync(root, { withFileTypes: true }).flatMap(e => {
    if (['__pycache__', '.git', 'node_modules'].includes(e.name)) return [];
    const file = path.join(root, e.name);
    if (e.isDirectory()) return descend ? files(file, true, accept) : [];
    return e.isFile() && accept(file) ? [file] : [];
  });
}

function inputs() {
  const rt = lib('benchmark').runtime(), study = path.dirname(rt.e2e);
  const ext = file => /\.(cjs|js|ps1|py|json|yaml)$/.test(file);
  const selected = [path.join(checkout, 'PLAN.md'), path.join(checkout, previousPin),
    ...[1, 2].map(n => path.join(checkout, controlsDir, 'ordinary75-claude-deployed-' + n + '.receipt.json')),
    ...files(path.dirname(__dirname), false, f => f.endsWith('.cjs')), ...files(__dirname),
    ...['probe.sh', 'example.pipe', 'jobs.jsonl', 'one.pipe', 'compare-jobs.py'].map(n => path.join(checkout, 'follow-up/fyld-queue/path-guard', n)),
    ...files(history, false, f => f.endsWith('.cjs')), ...files(rt.e2e, false, ext),
    path.join(study, 'protocol.json'), ...files(path.join(study, 'fixtures/research')),
    path.join(study, 'study1/protocol.json'), rt.tools.launcher, rt.tools.bin,
    path.join(project, 'kept-data/2026-12-04-runtime.json'), path.join(project, 'kept-data/2026-12-04-freeze.json'),
    path.join(project, 'private/harness-fixes/follow-up/study-008-scbench/protocol.json'),
    path.join(history, 'four-way/profiles.json')];
  for (const job of ['easy', 'medium', 'hard']) {
    selected.push(...files(path.join(study, 'study1/experiments', job)), ...files(path.join(benchmark, 'experiments', job, 'private')));
  }
  for (const [group, names] of Object.entries({
    'study-009': ['four-public.cjs','four-profile.cjs','four-protocol.json','public-replay.json','public-replay.py'],
    'study-008': ['queued.cjs','queued.json','mutations.cjs','telemetry.cjs','scbench_grade.py','scbench-environment.yaml','slop.json']
  })) for (const name of names) selected.push(path.join(benchmark, 'follow-up', group, name));
  const hashes = Object.fromEntries([...new Set(selected)].sort().map(f => {
    const rel = path.relative(checkout, f);
    return [(!rel.startsWith('..') && !path.isAbsolute(rel) ? rel : path.resolve(f)).replaceAll('\\', '/'), digest(f)];
  }));
  for (const dir of [rt.tools.cleanTools, path.dirname(rt.tools.node), path.dirname(rt.tools.python)]) {
    const sums = files(dir).sort().map(f => [path.relative(dir, f).replaceAll('\\', '/'), digest(f)]);
    hashes[path.resolve(dir).replaceAll('\\', '/') + '/'] = createHash('sha256').update(JSON.stringify(sums)).digest('hex');
  }
  hashes[path.resolve(rt.tools.rg).replaceAll('\\', '/')] = digest(rt.tools.rg);
  return hashes;
}

function verify() {
  const file = path.join(checkout, relativePin);
  const pin = json(file);
  assert.equal(git('hash-object', '--path=' + relativePin, file), git('rev-parse', 'HEAD:' + relativePin), 'Qualification pin changed');
  assert.match(pin.commit, /^[a-f0-9]{40}$/);
  assert.equal(git('rev-parse', pin.commit + ':harness'), pin.tree);
  assert.equal(git('rev-parse', 'HEAD:harness'), pin.tree, 'Candidate harness tree changed');
  assert.equal(git('status', '--porcelain', '--', 'harness'), '', 'Candidate harness worktree changed');
  assert.deepEqual(inputs(), pin.sha256, 'Qualification inputs changed since the freeze');
  return pin;
}
module.exports = { inputs, verify, relativePin, previousPin, controlsDir };
