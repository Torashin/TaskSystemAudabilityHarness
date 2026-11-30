'use strict';
// Trials for the 30 November 2026 choice between unchanged Superpowers and the Fyld candidate.
// Every arm runs against the pinned harness commit and the pinned Superpowers archive.
// An assignment arm adds exactly one line to the arm before it, so a difference has one cause.
const fs = require('node:fs');
const path = require('node:path');
const { execFileSync, spawnSync } = require('node:child_process');
const fixture = require('./fixture.cjs');
const bench = require('./benchmark.cjs');
const lines = require('./decision-lines.cjs');
const trace = require('./decision-trace.cjs');

const project = path.resolve(__dirname, '../..');
const study = path.join(project, 'private/claude-day-benchmark');
const prior = path.join(study, 'follow-up/study-009');
const out = path.join(__dirname, 'decision');
const PINS = { candidate: '69f07ff09e48a23d87014813f9e41641d1f78830', harnessTree: '9543ec658d7b651126ef717b54016416262de768',
  superpowers: '22f0b463e7a5e579904dd6211a520321035526f7', superpowersVersion: '7.0.2',
  nativeManifest: '45a7e9be61ae43ffe4553f6434cae0b6c9b93b12b7ac13f38286e410068c746a' };
// The 29 November runs set these dollar caps. The time limits are longer so a worker that has committed can also answer.
const LIMITS = {
  queue: { wallSeconds: 900, usd: 0.7, slots: { worker: 0.55, reader: 0.1 }, planSeconds: 120, codingSeconds: 700 },
  minute: { wallSeconds: 180, usd: 0.2, slots: { worker: 0.2 } },
  research: null,
};
// Dollars per token, fitted to 17 complete native receipts in capability-costs.json. Used only when a meter is incomplete.
const RATES = { cacheCreation: 0.1634e-6, cacheRead: 0.0087e-6, output: 0.5631e-6 };
// The owner's 30 November steer lets the trials take as long as they need. 1.90 dollars of the allowance was left.
const CEILING_USD = 1.8;
const ARMS = {
  queue: { superpowers: { setup: 'superpowers-windows', add: [] }, candidate: { setup: 'candidate', add: [] },
    'candidate-claim': { setup: 'candidate', add: ['claim'] }, 'candidate-close': { setup: 'candidate', add: ['claim', 'close'] },
    'candidate-commit': { setup: 'candidate', add: ['claim', 'close', 'commit'] },
    'candidate-plan': { setup: 'candidate', add: ['claim', 'close', 'commit', 'plan'] },
    // Superpowers does the coding, and the same four lines point at a staged copy of the task CLI.
    hybrid: { setup: 'superpowers-windows', add: ['claim', 'close', 'commit', 'plan'], hybrid: true } },
  minute: { superpowers: { label: 'superpowers', add: [] }, base: { label: 'revised', add: [] }, claim: { label: 'revised', add: ['claim'] },
    close: { label: 'revised', add: ['claim', 'close'] }, commit: { label: 'revised', add: ['claim', 'close', 'commit'] } },
  research: { superpowers: { setup: 'superpowers-windows' }, candidate: { setup: 'candidate' },
    hybrid: { setup: 'superpowers-windows', hybrid: true } },
};
const json = file => JSON.parse(fs.readFileSync(file, 'utf8'));
const save = (file, value) => fs.writeFileSync(file, JSON.stringify(value, null, 2) + '\n');

const assignment = (kind, add) => add.map(name => lines[kind][name]).join('');
const estimateUsd = t => Object.entries(RATES).reduce((sum, [key, rate]) => sum + (t?.[key] || 0) * rate, 0);
const charge = row => row.meterComplete && Number.isFinite(row.usd) ? row.usd : Math.max(row.usd || 0, estimateUsd(row.tokens));
function spent(dir = out) {
  const files = fs.existsSync(dir) ? fs.readdirSync(dir).filter(name => name.endsWith('.json')) : [];
  return files.flatMap(name => json(path.join(dir, name)).rows || []).reduce((sum, row) => sum + charge(row), 0);
}

function checkPins() {
  const tree = execFileSync('git', ['-C', project, 'rev-parse', PINS.candidate + ':harness'], { encoding: 'utf8', windowsHide: true }).trim();
  if (tree !== PINS.harnessTree) throw new Error('Candidate harness tree differs from the pin');
}

function enter(root) {
  const ctx = bench.runtime();
  const proof = execFileSync(ctx.tools.launcher, ['proof'], { encoding: 'utf8', windowsHide: true }).trim();
  if (process.env.STUDY6_HEADLESS !== '1' || proof !== 'non-interactive') throw new Error('Native headless desktop required');
  const load = name => require(path.join(ctx.e2e, name + '.cjs'));
  const adapter = require(path.join(prior, 'four-profile.cjs'));
  const candidate = adapter.archiveCandidate(project, PINS.candidate, path.join(root, 'inputs-' + process.pid, 'snapshot'));
  // The adapter must replace makeProfile before campaign.cjs copies the function at load.
  const { day } = adapter.installCandidateAdapter(ctx.e2e, candidate);
  const valid = day.validProfile;
  // A resumed session reports SessionStart:resume. The candidate check expects the startup name.
  day.validProfile = (config, init, hooks, ...rest) => valid(config, init, config.setup === 'candidate' && config.resumed ?
    hooks.map(h => h.hook_name === 'SessionStart:resume' ? { ...h, hook_name: 'SessionStart:startup' } : h) : hooks, ...rest);
  if (load('retest').upstream.commit !== PINS.superpowers) throw new Error('Superpowers archive differs from the pin');
  load('isolation').checkScratch(root);
  return { ...ctx, load, candidate, day };
}

/** The native scenario plus a provider stop, and for the hybrid one assignment ahead of each chat's first message. */
function trialClass(Scenario, day, hybridText) {
  return class Trial extends Scenario {
    start(role, options = {}) {
      const session = super.start(role, options), normal = session.onEvent;
      session.onEvent = event => {
        normal(event);
        const reason = day.serviceStop(event);
        if (reason) { this.batch.blocked ||= reason; void this.stopAll(reason); }
      };
      if (hybridText && role !== 'reader' && !options.resume) session.assignment = hybridText;
      return session;
    }
    send(session, text, tag) {
      const first = session?.assignment;
      if (first) session.assignment = null;
      return super.send(session, first ? first + '\n\n' + text : text, tag);
    }
  };
}

function summary(stage, kind, arm, repeat, result, extra) {
  const roles = Object.fromEntries(Object.entries(result.sessions || {}).map(([role, s]) => [role, {
    setup: s.setup, revision: s.revision, startupValid: s.startup?.valid === true, requests: s.observed?.modelCalls ?? null,
    messages: s.messages?.length ?? 0, completedTurns: (s.results || []).filter(r => r.subtype === 'success' && !r.error).length,
    interrupted: Boolean(s.interrupted) }]));
  const u = result.usage || {}, list = Object.values(roles);
  return { stage, kind, arm, repeat, run: result.run, at: result.startedAt, status: result.status, stop: result.stopReason || null,
    startupValid: list.length > 0 && list.every(r => r.startupValid), seconds: result.elapsedSeconds, roles,
    requests: list.reduce((sum, r) => sum + (r.requests || 0), 0), completedTurns: list.reduce((sum, r) => sum + r.completedTurns, 0),
    messages: list.reduce((sum, r) => sum + r.messages, 0), tokens: u.tokens || null, meterComplete: u.complete === true,
    usd: u.costUsd ?? null, incompleteSessions: u.incompleteSessions || [], ...extra };
}
/** Where the worker's requests went, and the exact controller files this arm's process loaded. */
function evidence(root, run) {
  const events = path.join(root, 'private-receipts', run, 'worker.events.jsonl');
  return { worker: fs.existsSync(events) ? trace.summarize(trace.read(events)) : null,
    controllerSha256: fixture.sha(fs.readFileSync(__filename)), linesSha256: fixture.sha(fs.readFileSync(require.resolve('./decision-lines.cjs'))) };
}

async function queueTrial(root, stage, arm, repeat) {
  const ctx = enter(root), spec = ARMS.queue[arm], limit = LIMITS.queue;
  require(path.join(ctx.e2e, '../protocol.json')).limits['queued-edits'] = limit;
  const plan = require(path.join(study, 'follow-up/study-008/queued.json'));
  const id = 'r' + repeat + '-queue-' + arm, caseRoot = path.join(root, id);
  // The hybrid has no installed harness, so its lines name a staged copy of the CLI inside the worker's folder.
  const cli = path.join(caseRoot, 'fyld/task-system/task.js').replaceAll('\\', '/');
  const place = text => spec.hybrid ? text.replaceAll('$env:CLAUDE_CONFIG_DIR/task-system/task.js', cli) : text;
  const extra = place(assignment('queue', spec.add)), first = spec.add.includes('plan') ? place(lines.queue.plan) : '';
  Object.assign(plan, { planSeconds: limit.planSeconds, codingSeconds: limit.codingSeconds,
    initial: plan.initial + first, go: plan.go + extra.replace(first, '') });
  const exercise = require(path.join(prior, 'four-runner.cjs')).loadQueuedExercise(path.join(study, 'follow-up/study-008/queued.cjs'));
  const Trial = trialClass(ctx.load('campaign').Scenario, ctx.day);
  const s = new Trial({ root: caseRoot, condition: 'queued-edits', repeat, setup: spec.setup, tools: ctx.tools });
  if (spec.hybrid) for (const rel of ['task-system', 'checks', 'core', 'scripts/lib']) {
    fs.cpSync(path.join(ctx.candidate.root, rel), path.join(caseRoot, 'fyld', rel), { recursive: true });
  }
  let data;
  try { data = await exercise(s, { load: ctx.load }); }
  catch (error) { data = { status: 'failed', error: error.message, verifiedOutcomes: null }; }
  const result = await s.finish(data);
  save(path.join(root, id + '.json'), result);
  const jobs = (result.jobs || []).map(j => ({ name: j.name, passed: j.grade?.passed ?? null, total: j.grade?.total ?? null,
    valid: j.grade?.valid === true, publicPass: j.publicPass, failed: (j.grade?.checks || []).filter(c => !c.pass).map(c => c.name) }));
  return summary(stage, 'queue', arm, repeat, result, { assignmentAdded: extra, promptSha256: fixture.sha(plan.initial + '\n' + plan.go),
    hidden: { passed: jobs.reduce((n, j) => n + (j.passed || 0), 0), total: jobs.reduce((n, j) => n + (j.total || 0), 0) }, jobs,
    planSaved: result.plan?.passed ?? null, planFiles: result.plan?.files || [], order: result.order || [],
    reader: result.reader ? { verified: result.reader.verified, clarity: result.reader.clarity, evidence: result.reader.evidence,
      directTests: result.reader.directTests } : null, error: result.error || null, ...evidence(root, id),
    receipt: id + '.json', receiptSha256: fixture.sha(fs.readFileSync(path.join(root, id + '.json'))) });
}

async function minuteTrial(root, stage, arm, repeat) {
  const spec = ARMS.minute[arm], extra = assignment('minute', spec.add);
  const armRoot = path.join(root, arm);
  fs.mkdirSync(armRoot);
  const r = await bench.one(armRoot, spec.label, repeat, PINS.candidate, false,
    { ...LIMITS.minute, prompt: fixture.prompt + extra });
  return { stage, kind: 'minute', arm, repeat, run: arm + '/r' + repeat + '-' + spec.label, status: r.turnComplete ? 'completed' : 'turn incomplete',
    stop: r.stop || null, startupValid: r.startupValid, seconds: r.liveMs / 1000, revision: r.revision, requests: r.requests,
    completedTurns: Number(r.turnComplete), messages: 1, tokens: r.observedTokens, meterComplete: r.meterComplete, usd: r.cliUsd,
    serviceStop: r.serviceStop || null, assignmentAdded: extra, promptSha256: fixture.sha(fixture.prompt + extra), grade: r.grade,
    ...evidence(armRoot, 'r' + repeat + '-' + spec.label),
    receipt: path.relative(root, r.receiptFile).replaceAll('\\', '/'), receiptSha256: r.receiptSha256 };
}

async function researchTrial(root, stage, arm, repeat) {
  const ctx = enter(root), spec = ARMS.research[arm];
  const id = 'r' + repeat + '-research-' + arm, caseRoot = path.join(root, id);
  const cli = path.join(caseRoot, 'fyld/task-system/task.js').replaceAll('\\', '/');
  const text = spec.hybrid ? lines.research(cli) : null;
  const Trial = trialClass(ctx.load('campaign').Scenario, ctx.day, text);
  const s = new Trial({ root: caseRoot, condition: 'queue', repeat, setup: spec.setup, tools: ctx.tools });
  if (spec.hybrid) for (const rel of ['task-system', 'checks', 'core', 'scripts/lib']) {
    fs.cpSync(path.join(ctx.candidate.root, rel), path.join(caseRoot, 'fyld', rel), { recursive: true });
  }
  let data;
  try { data = await ctx.load('scenarios').exercise(s); }
  catch (error) { data = { status: 'failed', error: error.message, verifiedOutcomes: null }; }
  const result = await s.finish(data);
  save(path.join(root, id + '.json'), result);
  const checkpoints = Object.fromEntries(Object.entries(result.checkpoints || {}).map(([name, c]) => [name, { status: c.status, reason: c.reason }]));
  const count = status => Object.values(checkpoints).filter(c => c.status === status).length;
  return summary(stage, 'research', arm, repeat, result, { assignment: text, assignmentBytes: text ? Buffer.byteLength(text) : 0,
    checkpoints, controls: { passed: count('passed'), failed: count('failed'), unexercised: count('unexercised') },
    numericRuns: result.numericRuns || [], verifiedRuns: result.verifiedRuns || [], fixtureIntact: result.fixtureIntact ?? null,
    startsByRole: result.startsByRole || null, reader: result.reader ? { verified: result.reader.verified, clarity: result.reader.clarity,
      checks: result.reader.checks ?? null } : null, error: result.error || null, ...evidence(root, id),
    receipt: id + '.json', receiptSha256: fixture.sha(fs.readFileSync(path.join(root, id + '.json'))) });
}

const TRIALS = { queue: queueTrial, minute: minuteTrial, research: researchTrial };

function run(stage, kind, arms, repeat) {
  if (!TRIALS[kind] || !arms.length || arms.some(arm => !ARMS[kind][arm])) throw new Error('Unknown kind or arm');
  const { stage: nativeStage, e2e, tools } = bench.runtime();
  require(path.join(prior, 'four-runner.cjs')).validateNativeCopy(nativeStage, PINS.nativeManifest);
  checkPins();
  const native = require(path.join(e2e, 'profile.cjs'));
  const root = fs.mkdtempSync(path.join(native.ROOT, 'fyld-decision-'));
  fs.mkdirSync(out, { recursive: true });
  const file = path.join(out, stage + '.json');
  const report = fs.existsSync(file) ? json(file) : { stage, pins: PINS, model: native.MODEL, effort: native.EFFORT,
    claudeCode: require(path.join(e2e, '../protocol.json')).claude.version, rows: [], blocks: [] };
  report.blocks.push({ kind, arms, repeat, root, limits: LIMITS[kind] || require(path.join(e2e, '../protocol.json')).limits.queue,
    controllerSha256: fixture.sha(fs.readFileSync(__filename)), linesSha256: fixture.sha(fs.readFileSync(require.resolve('./decision-lines.cjs'))) });
  report.stop = null;
  for (const arm of arms) {
    if (spent() >= CEILING_USD) { report.stop = 'Session spend ceiling reached'; break; }
    const rowFile = path.join(root, arm + '-' + repeat + '.row.json');
    // Windows tar first: Git Bash's tar reads C: as a remote host and cannot unpack the pinned harness.
    const env = { ...process.env, PATH: path.join(process.env.SystemRoot, 'System32') + path.delimiter + process.env.PATH };
    const proc = spawnSync(tools.launcher, ['headless', '', '', project, process.execPath, __filename, '--inside', kind, root, stage, arm, String(repeat)],
      { stdio: 'inherit', windowsHide: true, env });
    if (proc.status !== 0 || !fs.existsSync(rowFile)) { report.stop = 'Controller failed for ' + arm; break; }
    const row = json(rowFile);
    report.rows.push(row);
    save(file, report);
    console.log(arm, row.status, row.tokens?.total ?? 'no meter', row.meterComplete ? 'complete' : 'lower bound');
    if (row.serviceStop || /limit|sign-in|unavailable/i.test(row.stop || '') && row.stop !== 'wall limit') { report.stop = row.serviceStop || row.stop; break; }
    if (!row.startupValid) { report.stop = 'Invalid profile startup for ' + arm; break; }
  }
  save(file, report);
  console.log('Stage receipt ' + file + (report.stop ? ' stopped: ' + report.stop : ''));
}

if (require.main === module) {
  const [mode, ...rest] = process.argv.slice(2);
  if (mode === '--inside') {
    const [kind, root, stage, arm, repeat] = rest;
    TRIALS[kind](root, stage, arm, Number(repeat)).then(row => save(path.join(root, arm + '-' + repeat + '.row.json'), row))
      .catch(error => { console.error(error.stack || error.message); process.exitCode = 1; });
  } else if (mode === '--run') {
    const [stage, kind, arms, repeat = '1'] = rest;
    run(stage, kind, String(arms || '').split(',').filter(Boolean), Number(repeat));
  } else throw new Error('Use --run <stage> <queue|minute|research> <arm,arm> [repeat]');
}
module.exports = { ARMS, CEILING_USD, LIMITS, PINS, assignment, charge, estimateUsd, evidence, spent, summary, trialClass };
