'use strict';
const fs = require('node:fs');
const path = require('node:path');
const { execFileSync } = require('node:child_process');
const bench = require('./benchmark.cjs');
const decision = require('./decision.cjs');
const lines = require('./decision-lines.cjs');
const { sha } = require('./fixture.cjs');
const gp = require('./gpt-profile.cjs');
const { GptSession, zero, price, rates } = require('./gpt-session.cjs');
const gv = require('./gpt-variant.cjs');
const project = path.resolve(__dirname, '../..'), folder = path.join(__dirname, 'decision/gpt');
const study = path.join(project, 'private/claude-day-benchmark/follow-up');
const json = file => JSON.parse(fs.readFileSync(file, 'utf8'));
function save(file, value) {
  const tmp = file + '.' + process.pid + '.tmp';
  fs.writeFileSync(tmp, JSON.stringify(value, null, 2) + '\n');
  fs.renameSync(tmp, file);
}
const wire = (text, cli) => text.replaceAll('$env:CLAUDE_CONFIG_DIR/task-system/task.js', cli);
const argsFor = (kind, arms, repeat) => ['queue', 'research'].includes(kind) && [1, 2].includes(repeat) &&
  arms.length > 0 && arms.every(a => ['superpowers', 'hybrid', 'candidate', ...gv.ARMS].includes(a));

function gptSpent() {
  return ['queue', 'research'].flatMap(name => {
    const file = path.join(folder, name + '.json');
    if (!fs.existsSync(file)) return [];
    const report = json(file);
    return [...report.rows, ...(report.prelaunchFailures || []), ...(report.invalidAttempts || [])];
  }).reduce((sum, row) => sum + row.usd + (row.inFlightReserveUsd || 0), 0);
}
function budget() {
  const preflight = json(path.join(__dirname, 'decision/gpt-readiness.json'));
  return decision.spent() + preflight.interruptedLegacy.estimatedUsd + preflight.readinessReserveUsd +
    (preflight.meteredCheckUsd || 0) + (preflight.researchCheckUsd || 0) + gptSpent();
}

class Scenario {
  constructor(root, run, kind, arm, runtime, location, priorSpend, four = null) {
    this.root = path.join(root, run);
    this.repo = path.join(this.root, 'repo');
    this.load = name => require(path.join(runtime.e2e, name + '.cjs'));
    this.log = this.load('study7-support').casePaths(this.root).log;
    this.location = location;
    this.four = four;
    this.expectedInventory = four?.expectedInventory;
    this.arm = arm;
    this.kind = kind;
    this.condition = kind === 'queue' ? 'queued-edits' : 'queue';
    this.tools = runtime.tools;
    this.priorSpend = priorSpend;
    this.started = Date.now();
    this.limit = kind === 'queue' ? decision.LIMITS.queue : json(path.join(runtime.e2e, '../protocol.json')).limits.queue;
    this.deadline = this.started + this.limit.wallSeconds * 1000;
    this.roles = new Map();
    this.latest = new Map();
    this.milestones = [];
    this.timer = setTimeout(() => { void this.stopAll('wall limit'); }, this.limit.wallSeconds * 1000);
  }
  start(name, options = {}) {
    if (this.stopReason) throw new Error(this.stopReason);
    const arm = name === 'reader' ? 'stock' : this.arm;
    const session = new GptSession(this, name, options.cwd || this.repo, arm, options.resume ? options.profile : null);
    this.roles.set(name, session);
    return session;
  }
  send(session, text, tag) {
    if (this.stopReason || !session) return null;
    if (this.kind === 'research' && this.arm === 'hybrid' && session.name !== 'reader' && !session.messages.length &&
        !['resumedDeferred', 'resumedIdle'].includes(session.name)) text = lines.research(this.cli()) + '\n\n' + text;
    if (this.kind === 'research' && gv.usesVariant(this.arm) && session.name !== 'reader' && !session.messages.length &&
        !['resumedDeferred', 'resumedIdle'].includes(session.name)) text = gv.research(session.name === 'owner' ? 'owner' : 'worker', this.cli()) + '\n\n' + text;
    const rec = session.send(text, tag);
    this.mark(tag, { role: session.name, sent: true });
    return rec;
  }
  cli() { return gv.usesVariant(this.arm) ? gv.cliOf(this.location.variant) : path.join(this.location.candidate, 'task-system/task.js').replaceAll('\\', '/'); }
  mark(tag, detail) { this.milestones.push({ at: Date.now(), tag, ...detail }); }
  async wait(check, end = this.deadline) {
    while (!this.stopReason && Date.now() < Math.min(this.deadline, end)) {
      const value = check();
      if (value) return value;
      await new Promise(resolve => setTimeout(resolve, 170));
    }
    return this.stopReason ? null : check();
  }
  async close(session) { if (session) await session.close(); }
  async stopAll(reason) {
    this.stopReason ||= reason;
    await Promise.all([...this.roles.values()].map(s => this.close(s)));
  }
  usage() {
    const list = [...this.roles.values()], t = zero();
    for (const s of list) for (const k of Object.keys(t)) t[k] += s.meter.tokens[k];
    return { tokens: t, usd: price(t), requests: list.reduce((sum, s) => sum + s.meter.requests, 0),
      requestMeterComplete: list.every(s => s.meter.exact && !s.unmetered.size && !s.interrupted),
      meterComplete: list.length > 0 && list.every(s => s.meter.requests > 0 && !s.unmetered.size && !s.interrupted && !s.error) };
  }
  checkBudget() {
    const reserve = this.four ? Math.max(1, [...this.roles.values()].filter(r => r.active || r.pending).length) * this.four.reserve : 0.01;
    if (this.priorSpend + this.usage().usd >= (this.four?.ceiling ?? decision.CEILING_USD) - reserve && !this.stopReason) void this.stopAll('spend ceiling');
  }
}

async function coding(s) {
  const plan = require(path.join(study, 'study-008/queued.json')), original = { ...plan };
  try {
    plan.planSeconds = decision.LIMITS.queue.planSeconds;
    plan.codingSeconds = decision.LIMITS.queue.codingSeconds;
    if (s.arm === 'hybrid') {
      plan.initial += wire(lines.queue.plan, s.cli());
      plan.go += wire(lines.queue.claim + lines.queue.close + lines.queue.commit, s.cli());
    } else if (gv.ARMS.includes(s.arm)) {
      const extra = gv.coding(s.arm, s.cli(), wire(lines.queue.plan, s.cli()));
      plan.initial += extra.initial;
      plan.go += extra.go;
    }
    const exercise = require(path.join(study, 'study-009/four-runner.cjs')).loadQueuedExercise(path.join(study, 'study-008/queued.cjs'));
    const data = await exercise(s, { load: s.load });
    const successful = s.roles.get('reader')?.commands.filter(c => c.exitCode === 0).map(c => c.command.replaceAll('\\', '/')) || [];
    data.reader.directTests = data.jobs.filter(j => successful.some(cmd => cmd.includes('node ' + j.test))).map(j => j.name);
    return { ...data, promptSha256: sha(plan.initial + '\n' + plan.go) };
  } finally { Object.assign(plan, original); }
}

async function trial(kind, arm, repeat, root, priorSpend, four = null) {
  const runtime = bench.runtime(), run = 'r' + repeat + '-' + (four?.workload || kind) + '-' + arm;
  const proof = execFileSync(runtime.tools.launcher, ['proof'], { encoding: 'utf8', windowsHide: true }).trim();
  if (proof !== 'non-interactive') throw new Error('The benchmark needs the native noninteractive desktop');
  const location = gp.location();
  if (four) require('./gpt-four-way-profile.cjs').load(location);
  if (gv.usesVariant(arm)) location.variant = gv.snapshot(location);
  const s = new Scenario(root, run, kind, arm, runtime, location, priorSpend, four);
  let data;
  try {
    if (kind === 'queue') data = four ? await require('./gpt-four-way-workloads.cjs').coding(s, four.workload) : await coding(s);
    else data = four ? await require('./gpt-four-way-starts.cjs').research(s) : await s.load('scenarios').exercise(s);
  }
  catch (error) { data = { error: error.message }; }
  finally {
    clearTimeout(s.timer);
    await Promise.all([...s.roles.values()].map(role => s.close(role)));
    gp.switchInstructions(s.location, 'stock');
    if (four) await require('./gpt-four-way-skills.cjs').restore(location);
  }
  const roles = Object.fromEntries([...s.roles].map(([name, role]) => [name, { arm: role.arm, identity: role.sessionId, thread: role.profile.thread,
    startup: role.startup || null, sessionStartHook: gp.hasFyld(role.arm) ? role.hookPassed === true : null,
    error: role.error || null, interrupted: Boolean(role.interrupted), requests: role.meter.requests,
    ...(four && { tokens: role.meter.tokens, usd: price(role.meter.tokens), seconds: ((role.closedAt || Date.now()) - role.openedAt) / 1000,
      meterComplete: role.meter.requests > 0 && !role.unmetered.size && !role.interrupted && !role.error,
      requestMeterComplete: role.meter.exact && !role.unmetered.size && !role.interrupted,
      reserveUsd: role.interrupted || role.unmetered.size ? four.reserve : 0 }),
    messages: role.messages.map(({ tag, sentAt, ackAt, text }) => ({ tag, sentAt, ackAt, ...(four && { sha256: sha(text) }) })), turns: role.results.map(r => r.subtype) }]));
  const list = Object.values(roles), startupValid = list.length > 0 && list.every(r => r.startup?.valid && !r.error && r.sessionStartHook !== false);
  const receipt = run + '.json', file = path.join(root, receipt);
  save(file, { run, roles, usage: s.usage(), data, milestones: s.milestones, stop: s.stopReason || null });
  const row = { stage: four ? 'four-way-' + four.workload : 'gpt-' + kind, kind, arm, repeat, run,
    ...(four && { workload: four.workload, inFlightReserveUsd: list.reduce((sum, r) => sum + r.reserveUsd, 0) }),
    at: new Date(s.started).toISOString(), seconds: (Date.now() - s.started) / 1000,
    startupValid, status: data.error || s.stopReason ? 'incomplete' : 'completed', error: data.error || null, stop: s.stopReason || null, roles,
    ...s.usage(), messages: list.reduce((n, r) => n + r.messages.length, 0),
    completedTurns: list.reduce((n, r) => n + r.turns.filter(t => t === 'success').length, 0),
    reader: data.reader || null, receipt, receiptSha256: sha(fs.readFileSync(file)) };
  if (kind === 'queue') {
    const jobs = data.jobs || [];
    Object.assign(row, { jobs: jobs.map(j => ({ name: j.name, passed: j.grade.passed, total: j.grade.total, valid: j.grade.valid, publicPass: j.publicPass })),
      hidden: { passed: jobs.reduce((n, j) => n + j.grade.passed, 0), total: jobs.reduce((n, j) => n + j.grade.total, 0) },
      order: data.order || [], planSaved: data.plan?.passed ?? null, promptSha256: data.promptSha256 || null });
  } else {
    const marks = data.checkpoints || {}, count = name => Object.values(marks).filter(c => c.status === name).length;
    Object.assign(row, { checkpoints: marks, controls: { passed: count('passed'), failed: count('failed'), unexercised: count('unexercised') },
      fixtureIntact: data.fixtureIntact ?? null, numericRuns: data.numericRuns || [], verifiedRuns: data.verifiedRuns || [], startsByRole: data.startsByRole || null });
  }
  return row;
}

function run(kind, arms, repeat) {
  if (!argsFor(kind, arms, repeat)) throw new Error('Use --run queue|research arm,arm 1|2');
  if (!json(path.join(__dirname, 'decision/gpt-readiness.json')).passed) throw new Error('GPT readiness has not passed');
  const runtime = bench.runtime(), root = require(path.join(runtime.e2e, 'profile.cjs')).ROOT;
  require(path.join(study, 'study-009/four-runner.cjs')).validateNativeCopy(runtime.stage, decision.PINS.nativeManifest);
  fs.mkdirSync(folder, { recursive: true });
  const file = path.join(folder, kind + '.json'), lock = path.join(gp.location().root, 'trial.lock');
  const fd = fs.openSync(lock, 'wx');
  try {
    const report = fs.existsSync(file) ? json(file) : { provider: 'openai', stage: 'gpt-' + kind, model: gp.MODEL, effort: gp.EFFORT,
      pins: decision.PINS, codex: execFileSync('codex', ['--version'], { encoding: 'utf8' }).trim(), usdPerMillionTokens: rates, blocks: [], rows: [] };
    for (const arm of arms) {
      const previous = report.rows.find(r => r.arm === arm && r.repeat === repeat);
      if (previous) {
        if (previous.startupValid) throw new Error('Attempt already exists for ' + arm + ' repeat ' + repeat);
        const block = report.blocks.find(b => fs.existsSync(path.join(b.root, previous.receipt)));
        (report.invalidAttempts ||= []).push({ ...previous, block });
        report.blocks = report.blocks.filter(b => b !== block);
        report.rows = report.rows.filter(r => r !== previous);
      }
      const spent = budget();
      if (spent >= decision.CEILING_USD - 0.01) { report.stop = 'spend ceiling'; save(file, report); process.exitCode = 2; break; }
      const scratch = fs.mkdtempSync(path.join(root, 'fyld-gpt-'));
      report.blocks.push({ kind, arms: [arm], repeat, root: scratch, spentBefore: spent,
        ...(gv.ARMS.includes(arm) ? { variant: gv.receipt(gv.usesVariant(arm) ? gv.cliOf(gv.snapshot(gp.location())) : null, wire(lines.queue.plan, '<cli>')) } : {}),
        controllerHashes: Object.fromEntries(['gpt-decision', 'gpt-session', 'gpt-profile', 'gpt-rpc', 'gpt-research-identity', 'gpt-variant'].map(k => [k, sha(fs.readFileSync(path.join(__dirname, k + '.cjs')))])) });
      save(file, report);
      execFileSync(runtime.tools.launcher, ['headless', '', '', project, process.execPath, __filename, '--inside', kind, arm, String(repeat), scratch, String(spent)],
        { stdio: 'inherit', windowsHide: true });
      const row = json(path.join(scratch, 'row.json'));
      report.rows.push(row);
      report.stop = row.stop || row.error || (row.startupValid ? null : 'invalid profile');
      save(file, report);
      console.log(kind, arm, repeat, row.status, row.requests, row.tokens.total, row.stop || '');
      if (report.stop) { process.exitCode = 2; break; }
    }
  } finally { fs.closeSync(fd); fs.unlinkSync(lock); }
}

if (require.main === module) {
  const [mode, kind, arm, repeat, root, amount] = process.argv.slice(2);
  if (mode === '--inside') trial(kind, arm, Number(repeat), root, Number(amount)).then(row => save(path.join(root, 'row.json'), row)).catch(e => { console.error(e.message); process.exitCode = 1; });
  else if (mode === '--run') run(kind, arm.split(','), Number(repeat));
  else throw new Error('Expected --run');
}
module.exports = { argsFor, budget, save, Scenario, trial };
