'use strict';
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { createHash } = require('node:crypto');
const { execFileSync } = require('node:child_process');
const { checkout, json } = require('./drivers/materials.cjs');
const { keepReport } = require('./record-results.cjs');
const { withBoardLock } = require('../../harness/task-system/queue-claim.js');
const { writeAtomic } = require('../../harness/task-system/session-page.js');
const { items, rows } = require('../../harness/task-system/queue.js');
const { field, ownerOf } = require('../../harness/task-system/lean-board.js');
const { pendingFile } = require('../../harness/task-system/finish-commit.js');
const { schedule } = require('./subscription.cjs');
const ordinary = require('./qualification-results.cjs');
const publicCoding = require('./public-results.cjs');
const queue = require('./queue-results.cjs');

const groups = ['ordinary', 'public', 'queue', 'handoff'];
const providers = ['codex', 'claude'];
const filename = '2026-12-08-repaired-decision.json';
const plannedStarts = { ordinary: 16, public: 19, queue: 9, handoff: 9 };
const names = { ordinary75: '75-check coding', median: 'median coding', public: 'public coding', queue: 'research queue', handoff: 'queue handoff' };
const qualityRules = { ordinary75: ['checks', 'defects', 'unsound', 'validity'], median: ['checks', 'ownTests', 'closed', 'committed', 'validity'],
  public: ['setup', 'namedChecks', 'siblingFolders', 'fullSample'], queue: ['ownerControls', 'planSaved', 'releaseHonoured', 'committedAndCited', 'noStuckTasks', 'validity'],
  handoff: ['completeHandoffs', 'validity'] };
const priorLimits = { 'codex/ordinary75': [2453274, false, 'worker'], 'claude/median': [641605, false, 'all'], 'codex/queue': [5427047, true, 'all'] };
const sha = bytes => createHash('sha256').update(bytes).digest('hex');
const titles = { checks: 'checks passed', defects: 'seeded defects caught', unsound: 'tests failing on the reference',
  ownTests: 'own tests passed', closed: 'task closed', committed: 'code committed', validity: 'valid setup and grade',
  allTokens: 'all-role tokens against deployed', previousTokens: 'tokens against the earlier candidate', setup: 'valid setup',
  namedChecks: 'named checks passed', siblingFolders: 'sibling folders accepted', fullSample: 'eight matched public runs per setup', ownerControls: 'owner controls passed',
  planSaved: 'plan saved', releaseHonoured: 'go-ahead respected', committedAndCited: 'results committed and cited',
  noStuckTasks: 'completed queue items with closed tasks', completeHandoffs: 'complete handoffs' };

function checkGroup(item, r) {
  const cases = [];
  for (const provider of providers) {
    if (item === 'ordinary') {
      for (const workload of ['ordinary75', 'median']) {
        const c = ordinary.compare(r.rows, workload, provider);
        assert.deepEqual(r.comparisons.find(row => row.provider === provider && row.workload === workload), c);
        const { candidate, baseline } = c.rules.allTokens;
        cases.push({ ...c, tokens: { candidate, deployed: baseline } });
      }
    } else if (item === 'public') {
      const c = publicCoding.compare(r.runs, provider);
      assert.deepEqual(r.models[provider], c);
      const { tokens, ...other } = c.rules;
      const rules = Object.fromEntries(Object.entries({ ...other, allTokens: tokens }).map(([key, status]) => [key, { status }]));
      cases.push({ provider, workload: item, rules, pass: c.verdict === 'pass', coverage: c.coverage, matchedVerdict: c.matchedVerdict,
        quality: { candidate: c.candidate, deployed: c.deployed },
        tokens: { candidate: c.candidate.tokens, deployed: c.deployed.tokens } });
    } else {
      const c = queue.comparison(item, provider, r.rows);
      assert.deepEqual(r.comparisons.find(row => row.provider === provider), c);
      const rules = Object.fromEntries(Object.entries(c.rules).map(([key, ok]) => [key, { status: ok ? 'pass' : 'fail' }]));
      rules.validity = { status: c.invalid.length ? 'inconclusive' : 'pass', invalidRuns: c.invalid };
      rules.allTokens = { status: c.tokens.status };
      if (c.tokens.previous) rules.previousTokens = { status: c.tokens.previousStatus, scope: 'all',
        candidate: c.tokens.candidate, baseline: c.tokens.previous };
      const observations = r.rows.filter(row => row.provider === provider && row.arm !== 'previous');
      const issues = item === 'queue' ? observations.map(row => ({ id: row.id, arm: row.arm,
        unreached: Object.keys(row.controls).filter(key => row.controls[key] === 'unexercised') })).filter(row => row.unreached.length)
        : observations.filter(row => !row.pass).map(row => ({ id: row.id, arm: row.arm }));
      cases.push({ provider, workload: item, rules, quality: c.quality, issues, pass: c.pass,
        tokens: { candidate: c.tokens.candidate, deployed: c.tokens.deployed } });
    }
  }
  assert.equal(item === 'public' ? Object.keys(r.models).length : r.comparisons.length, cases.length);
  assert.equal(r.pass, cases.every(c => c.pass), 'Inconsistent pass flag for ' + item);
  return cases;
}

function unavailable(item, source) {
  const cases = [];
  for (const workload of item === 'ordinary' ? ['ordinary75', 'median'] : [item]) for (const provider of providers) {
    const rules = Object.fromEntries(qualityRules[workload].map(key => [key, { status: source.verdict === 'failed' ? 'fail' : 'inconclusive' }]));
    if (workload === 'public') rules.fullSample.status = 'inconclusive';
    const records = source.receipts.filter(r => r.provider === provider && r.workload === (item === 'queue' ? 'research' : workload));
    const tokens = Object.fromEntries(['candidate', 'deployed'].map(arm => {
      const read = records.filter(r => r.arm === arm);
      return [arm, read.length ? { tokens: ordinary.pooled(read.map(r => r.all)).tokens, lowerBound: true } : null];
    }));
    rules.allTokens = { status: 'inconclusive' };
    if (priorLimits[provider + '/' + workload]) rules.previousTokens = { status: 'inconclusive' };
    cases.push({ provider, workload, pass: false, unavailable: true, reason: source.summary, rules, tokens });
  }
  return cases;
}

function summarize(pin, frozen, inputs) {
  assert.equal(frozen.commit, pin.commit);
  const cases = groups.flatMap(item => {
    assert.equal(inputs[item].source.item, 'r3-' + item);
    if (inputs[item].terminal) return unavailable(item, inputs[item].source);
    const r = inputs[item].report;
    assert.deepEqual(r.pin, pin);
    assert.equal(r.item, 'r3-' + item);
    assert.equal(r.liveRuns, plannedStarts[item]);
    return checkGroup(item, r);
  });
  const exceptions = [];
  for (const c of cases) {
    if (!c.unavailable) assert.equal(c.rules.allTokens.status, ordinary.atMost(c.tokens.candidate, c.tokens.deployed));
    const previous = c.rules.previousTokens;
    const prior = priorLimits[c.provider + '/' + c.workload];
    if (prior && !c.unavailable) {
      assert(previous, 'Missing earlier candidate limit for ' + c.provider + '/' + c.workload);
      assert.deepEqual([previous.baseline.tokens, previous.baseline.lowerBound, previous.scope], prior);
      assert.equal(previous.status, ordinary.atMost(previous.candidate, previous.baseline));
    }
    for (const [name, rule] of Object.entries(c.rules)) {
      assert(['pass', 'fail', 'inconclusive'].includes(rule.status), 'Unknown status for ' + name);
      if (rule.status !== 'pass') exceptions.push({ provider: c.provider, workload: c.workload, name, status: rule.status });
    }
    assert.equal(c.pass, Object.values(c.rules).every(r => r.status === 'pass'));
  }
  const modelTotals = Object.fromEntries(providers.map(provider => {
    const rows = cases.filter(c => c.provider === provider);
    const totals = Object.fromEntries(['candidate', 'deployed'].map(arm => {
      const known = rows.map(c => c.tokens[arm]).filter(Boolean);
      if (!known.length) return [arm, null];
      const sum = ordinary.pooled(known);
      return [arm, { ...sum, lowerBound: sum.lowerBound || known.length < rows.length }];
    }));
    return [provider, { ...totals, status: totals.candidate && totals.deployed ? ordinary.atMost(totals.candidate, totals.deployed) : 'inconclusive' }];
  }));
  const freshStarts = Object.entries(frozen.startup).flatMap(([setup, models]) => providers.map(provider => {
    const m = models[provider];
    return { setup, provider, instructionBytes: m.instructionBytes, instructionSha256: m.instructionSha256,
      enabledSkills: m.enabledSkills, hooks: m.hooks };
  }));
  const liveRuns = groups.reduce((n, item) => n + (inputs[item].report?.liveRuns ?? inputs[item].source.receipts.length), 0);
  const omittedPublicTrials = providers.flatMap(provider => publicCoding.sample(provider).omittedTrials);
  return { item: 'r3-decision', pin, tree: frozen.tree, plannedRuns: Object.values(plannedStarts).reduce((a, b) => a + b, 0),
    liveRuns, omittedPublicTrials, originalDecision: 'kept-data/2026-12-08-unified-decision.json',
    sources: groups.map(item => ({ ...inputs[item].source, baselines: inputs[item].report?.sources || inputs[item].report?.historicalSources })),
    startupMethod: frozen.method, freshStarts, cases, modelTotals, exceptions,
    decision: exceptions.length ? 'keep deployed' : 'qualifies for release' };
}

function section(result, kept) {
  const groups = [];
  for (const c of result.cases) {
    const issues = result.exceptions.filter(e => e.provider === c.provider && e.workload === c.workload);
    if (!issues.length) continue;
    const statuses = ['fail', 'inconclusive'].flatMap(status => {
      const matched = issues.filter(e => e.status === status).map(e => titles[e.name] || e.name);
      return matched.length ? [matched.join(', ') + ' (' + (status === 'fail' ? 'failed' : 'inconclusive') + ')'] : [];
    });
    groups.push('- ' + (c.provider === 'codex' ? 'Luna' : 'Haiku') + ', ' + names[c.workload] + ' — ' + statuses.join('. ') + '.');
  }
  const line = result.exceptions.length ? 'Keep deployed. The candidate missed or could not settle the following release checks.' :
    'The candidate qualifies for release. Both models passed the quality and token rules on all five workloads.';
  const heading = '## Repaired candidate qualification at `' + result.pin.commit.slice(0, 7) + '`';
  const terminal = result.sources.filter(s => s.verdict).map(s =>
    s.item + ' closed ' + s.verdict + ' with ' + s.receipts.length + ' verified receipts and no usable qualification report. ' + s.summary.trim());
  const note = '\n\nThe public coding schedule covers seven matched runs on Luna and six on Haiku. Release requires eight on each model. ' +
    'The five omitted trials were Luna candidate run 8 and Haiku runs 7 and 8 on both setups. The ordinary coding schedule reuses two previously measured Haiku deployed runs.';
  const audit = '\n\nThe decision records receipts for ' + result.liveRuns + ' of ' + result.plannedRuns +
    ' scheduled new trials, the baselines, startup measurements and token totals. ' +
    '[Repaired candidate decision](' + kept.path + ') · [Original candidate decision](' + result.originalDecision + ')';
  return { heading, text: heading + '\n\n' + line + (groups.length ? '\n\n' + groups.join('\n') : '') +
    (terminal.length ? '\n\n' + terminal.join('\n\n') : '') + note + audit };
}

function addFindings(root, part) {
  return withBoardLock(path.join(root, 'task_list'), 'qualification-findings', () => {
    const file = path.join(root, 'FINDINGS.md'), current = fs.readFileSync(file, 'utf8');
    const body = current.replaceAll('\r\n', '\n');
    const headings = body.split('\n').filter(line => line === part.heading);
    if (headings.length) {
      assert(headings.length === 1 && ('\n' + body + '\n').includes('\n' + part.text + '\n'), 'Existing qualification finding differs');
      return;
    }
    const separator = current.endsWith('\n\n') ? '' : current.endsWith('\n') ? '\n' : '\n\n';
    writeAtomic(file, current + separator + part.text + '\n');
  });
}

function terminalGroup(root, item, pin) {
  assert(groups.includes(item));
  const id = 'r3-' + item, board = path.join(root, 'task_list'), job = items(board).find(job => job.id === id);
  if (!job || job.status !== 'done' || !['failed', 'inconclusive'].includes(job.verdict)) return null;
  const git = (...args) => execFileSync('git', args, { cwd: root, windowsHide: true, maxBuffer: 16 * 1024 * 1024 });
  function proof(file) {
    assert(!path.isAbsolute(file) && !file.split(/[\\/]/).includes('..'), 'Expected repository evidence path');
    const blob = git('rev-parse', 'HEAD:' + file).toString().trim();
    assert.equal(git('hash-object', '--path=' + file, file).toString().trim(), blob, 'Uncommitted ' + file);
    return { file, sha256: sha(git('cat-file', 'blob', blob)), blob };
  }
  assert(/^\d+$/.test(job.task) && ownerOf(job.text), 'Terminal item has no task or owner');
  assert(!fs.existsSync(pendingFile(board, job.task)), 'Pending finish for ' + id);
  const boardFile = proof(path.relative(root, job.path).replaceAll('\\', '/'));
  const matches = names => names.split(/\r?\n/).filter(n => path.posix.basename(n).startsWith(job.task + '_'));
  const names = matches(git('ls-tree', '-r', '--name-only', 'HEAD', '--', 'task_list/done').toString());
  assert.equal(names.length, 1, 'Missing committed done record for ' + id);
  const done = proof(names[0]), record = fs.readFileSync(path.join(root, done.file), 'utf8');
  assert(field(record, 'id').replaceAll('"', '') === job.task && field(record, 'status') === 'done' &&
    field(record, 'item') === id && ownerOf(record) === ownerOf(job.text), 'Mismatched committed done record');
  const open = path.join(board, 'open');
  assert(!(fs.existsSync(open) && fs.readdirSync(open).some(name => name.startsWith(job.task + '_'))) &&
    !matches(git('ls-tree', '-r', '--name-only', 'HEAD', '--', 'task_list/open').toString()).length, 'Task remains open');
  const ledger = 'task_list/results.jsonl', match = r => !r.captured && r.item === id && r.task === job.task;
  const committedRows = git('show', 'HEAD:' + ledger).toString().split(/\r?\n/).filter(Boolean).map(JSON.parse).filter(match);
  assert.equal(committedRows.length, 1, 'Expected one committed terminal row');
  assert.deepEqual(rows(board).filter(match), committedRows, 'Uncommitted terminal row');
  const [row] = committedRows;
  assert(row.verdict === job.verdict && row.summary?.trim(), 'Missing terminal verdict or explanation');
  const evidence = row.result ? proof(row.result.path) : null;
  if (evidence) assert(evidence.blob === row.result.blob && evidence.sha256 === row.result.sha256, 'Changed terminal evidence');
  const folder = 'kept-data/unified-' + pin.commit.slice(0, 12) + '-receipts';
  const tracked = new Set(git('ls-tree', '-r', '--name-only', 'HEAD', '--', folder).toString().split(/\r?\n/));
  const receipts = [];
  let manifest;
  for (const { id, workload, provider, arm, repeat } of schedule(item)) {
    const file = folder + '/' + id + '.receipt.json';
    if (!tracked.has(file)) {
      assert(!fs.existsSync(path.join(root, file)), 'Uncommitted partial receipt ' + id);
      continue;
    }
    const ref = proof(file), identity = { id, workload, provider, arm, repeat };
    const r = ordinary.readReceipt(path.join(root, file), identity, pin);
    const all = ordinary.pooled([{ tokens: r.meter.tokens.total, lowerBound: r.lowerBound }]);
    manifest ??= git('show', 'HEAD:kept-data/MANIFEST.md').toString();
    assert(manifest.includes('(' + file.slice(10) + ') `' + ref.sha256 + '`'), 'Missing partial receipt citation');
    receipts.push({ ...ref, ...identity, all });
  }
  return { terminal: true, source: { item: id, task: job.task, verdict: row.verdict, summary: row.summary, receipts, boardFile, done,
    ledger, rowSha256: sha(JSON.stringify(row)), evidence } };
}

function recordDecision() {
  const pin = ordinary.readPin(), inputs = {};
  for (const item of groups) {
    const terminal = terminalGroup(checkout, item, pin);
    if (terminal) { inputs[item] = terminal; continue; }
    assert(require('./campaign.cjs').committed(checkout, item, pin), 'Awaiting committed r3-' + item);
    const file = 'kept-data/2026-12-08-repaired-' + item + '.json';
    const blob = execFileSync('git', ['rev-parse', 'HEAD:' + file], { cwd: checkout, windowsHide: true, encoding: 'utf8' }).trim();
    const bytes = execFileSync('git', ['cat-file', 'blob', blob], { cwd: checkout, windowsHide: true, maxBuffer: 16 * 1024 * 1024 });
    inputs[item] = { source: { item: 'r3-' + item, file, sha256: sha(bytes), blob }, report: JSON.parse(bytes) };
  }
  const result = summarize(pin, json(path.join(checkout, pin.file)), inputs);
  const kept = keepReport(checkout, filename, result, 'node follow-up/unification/decision.cjs', 'the queue and FINDINGS.md');
  addFindings(checkout, section(result, kept));
  return { ...kept, decision: result.decision };
}

if (require.main === module) {
  try { console.log(JSON.stringify(recordDecision())); }
  catch (error) { console.error(error.message); process.exitCode = 1; }
}
module.exports = { summarize, section, addFindings, terminalGroup, recordDecision };
