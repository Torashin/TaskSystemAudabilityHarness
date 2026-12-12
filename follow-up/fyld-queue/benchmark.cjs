'use strict';
const fs = require('node:fs');
const path = require('node:path');
const { execFileSync, spawnSync } = require('node:child_process');
const fixture = require('./fixture.cjs');

const project = path.resolve(__dirname, '../..');
const study = path.join(project, 'private/claude-day-benchmark');
const prior = path.join(study, 'follow-up/study-009');
const manifest = '45a7e9be61ae43ffe4553f6434cae0b6c9b93b12b7ac13f38286e410068c746a';
const frozen = 'd164eba46de1871f41126c0ed0ef6fbf35048354';
const revised = '6841f5fc78c569a54905ea310180a9481b309777';
const arms = { stock: 'stock', deployed: 'everyday', frozen: 'candidate', revised: 'candidate', superpowers: 'superpowers-windows' };
const order = ['revised', 'stock', 'frozen', 'superpowers', 'deployed'];
const budget = { wallSeconds: 60, usd: 0.20, slots: { worker: 0.20 } };
const dispatchBudget = { wallSeconds: 60, usd: 0.15, slots: { worker: 0.15 } };
const json = file => JSON.parse(fs.readFileSync(file, 'utf8'));
const save = (file, row) => fs.writeFileSync(file, JSON.stringify(row, null, 2) + '\n');
function runtime() {
  const stage = json(path.join(study, 'private/study8-day-20261129-stage.json')).stage;
  const ready = json(path.join(stage, 'readiness.json'));
  if (!ready.passed) throw new Error('Native isolation rehearsal did not pass');
  return { stage, e2e: path.join(stage, 'follow-up/study-006/e2e'), tools: ready.tools };
}

function offlineGrade(s, usesTask, native) {
  const grader = fs.mkdtempSync(path.join(s.root, 'offline-'));
  s.guard.profileTemp(grader);
  return require('./regrade.cjs').measure(s.guard, grader, s.tools, native, s.repo, s.log, usesTask);
}

function dispatchBrief(text, cli, repo) {
  const local = path.relative(repo, cli).replaceAll('\\', '/'), absolute = cli.replaceAll('\\', '/');
  if (!text.includes('T = node "' + absolute + '"')) throw new Error('Compact brief did not name the staged CLI');
  const coding = text.trim().replace(absolute, local).replace(/T finish --item repair --verdict measured[^\n]*/, '').trimEnd();
  return coding + '\nFor this coding repair, claim calibrate.cjs and check.cjs. Keep check.cjs unchanged. After the edit run T finish --item repair --verdict adopted --run node check.cjs as your first check. End the command at check.cjs. Commit the source, receipt and named board files.';
}
// options.prompt and a longer options.wallSeconds let a later trial reuse this controller on the same fixture.
async function one(root, label, repeat, revisedPin = revised, dispatch = false, options = {}) {
  if (!Object.hasOwn(arms, label) || ![1, 2].includes(repeat)) throw new Error('Unknown scheduled trial');
  const { e2e, tools } = runtime(), setup = arms[label];
  const { prompt: assigned, ...limit } = { ...(dispatch ? dispatchBudget : budget), ...options };
  const proof = execFileSync(tools.launcher, ['proof'], { encoding: 'utf8', windowsHide: true }).trim();
  if (process.env.STUDY6_HEADLESS !== '1' || proof !== 'non-interactive') throw new Error('Native headless desktop required');
  const load = name => require(path.join(e2e, name + '.cjs'));
  load('isolation').checkScratch(root);
  require(path.join(e2e, '../protocol.json')).limits['fyld-minute'] = limit;
  let candidate;
  if (setup === 'candidate' || dispatch) {
    const adapter = require(path.join(prior, 'four-profile.cjs'));
    const dst = path.join(root, 'inputs-' + repeat + '-' + label, 'snapshot');
    candidate = adapter.archiveCandidate(project, dispatch || label === 'revised' ? revisedPin : frozen, dst);
    if (setup === 'candidate') adapter.installCandidateAdapter(e2e, candidate);
  }
  const native = load('profile'), { Scenario } = load('campaign');
  const id = 'r' + repeat + '-' + label;
  const s = new Scenario({ root: path.join(root, id), condition: 'fyld-minute', setup, repeat, tools });
  clearTimeout(s.timer);
  try {
    const p = native.makeProfile(setup, path.join(s.root, 'worker'));
    load('coding-profile').prepareHarnessHooks(p, tools.cleanTools);
    if (p.plugin) load('retest').adaptHook(native.ROOT, p.plugin, tools.cleanTools);
    const env = native.cleanEnv({ ...native.isolatedEnv(p.home), CLAUDE_CODE_SESSION_ID: 'fixture-owner' });
    let cli = p.task;
    if (dispatch && !cli) {
      const target = path.join(s.root, 'worker/harness');
      for (const rel of ['task-system', 'checks', 'core', 'scripts/lib']) fs.cpSync(path.join(candidate.root, rel), path.join(target, rel), { recursive: true });
      cli = path.join(target, 'task-system/task.js');
    }
    const command = cli && ((...args) => native.must(process.execPath, [cli, ...args], { cwd: s.repo, env }));
    fixture.prepare(s.repo, command);
    const prompt = assigned || (dispatch ? dispatchBrief(command('next', 'repair', '--brief', '--compact'), cli, s.repo) : fixture.prompt);
    native.initRepo(s.repo);
    s.started = Date.now();
    s.deadline = s.started + limit.wallSeconds * 1000;
    s.timer = setTimeout(() => void s.stopAll('wall limit'), limit.wallSeconds * 1000);
    const w = s.start('worker', { profile: p });
    const observe = w.onEvent;
    w.onEvent = event => {
      observe(event);
      const reason = load('day').serviceStop(event);
      if (reason) { s.batch.blocked = reason; void s.stopAll(reason); }
    };
    s.send(w, prompt, 'repair');
    const settled = await s.wait(() => w.atRest || w.exited);
    if (!settled && !s.stopReason) await s.stopAll('wall limit');
    const liveMs = Date.now() - s.started;
    await s.close(w);
    await w.done;
    clearTimeout(s.timer);
    const turn = { acknowledged: Boolean(w.messages[0]?.ackAt), result: w.lastResult?.subtype ?? null,
      resultError: w.lastResult?.is_error ?? null, exit: w.exited?.code ?? null };
    const grade = offlineGrade(s, Boolean(cli), native);
    const turnComplete = turn.acknowledged && turn.result === 'success' && turn.resultError === false && turn.exit === 0 && !s.stopReason;
    const receipt = await s.finish({ grade, liveMs, turn, turnComplete, verifiedOutcomes: Number(grade.complete && turnComplete) });
    const receiptFile = path.join(s.log, 'receipt.json');
    save(receiptFile, receipt);
    const worker = receipt.sessions.worker, u = receipt.usage;
    return { label, repeat, revision: worker.revision, model: worker.startup.model, startupValid: worker.startup.valid,
      usesTaskRecord: Boolean(cli), ...(dispatch ? { taskRevision: candidate.revision, promptSha256: fixture.sha(prompt),
        promptBytes: Buffer.byteLength(prompt), installedInstructions: worker.startup.hasInstructionFile, installedTaskCli: worker.startup.hasTaskCli,
        loadedQueueSkill: worker.startup.mergedHarnessSkill, startupHooks: worker.startup.hooks.length } : {}),
      liveMs, stop: receipt.stopReason, serviceStop: s.batch.blocked, turn, turnComplete, grade, requests: worker.observed.modelCalls,
      meterComplete: u.complete, rawTokens: u.complete ? u.tokens.total : null, observedTokens: u.tokens, cliUsd: u.costUsd,
      receiptFile, receiptSha256: fixture.sha(fs.readFileSync(receiptFile)) };
  } catch (error) {
    clearTimeout(s.timer);
    await s.stopAll('controller failed');
    s.guard.dispose();
    throw error;
  }
}

function blockStop(rows) {
  if (rows.some(r => r.serviceStop)) return 'Shared provider stop';
  if (rows.some(r => !r.startupValid)) return 'Invalid profile startup';
  return rows.some(r => r.turnComplete && r.grade.complete && r.meterComplete) ? null : 'No completed, metered handoff in block one';
}
function run(resume) {
  const { stage, e2e, tools } = runtime();
  require(path.join(prior, 'four-runner.cjs')).validateNativeCopy(stage, manifest);
  const native = require(path.join(e2e, 'profile.cjs'));
  const root = resume ? path.resolve(resume) : fs.mkdtempSync(path.join(native.ROOT, 'fyld-minute-'));
  require(path.join(e2e, 'isolation.cjs')).checkScratch(root);
  const report = { root, model: native.MODEL, effort: native.EFFORT, revised, frozen, nativeManifest: manifest,
    fixtureSha256: fixture.sha(fs.readFileSync(require.resolve('./fixture.cjs'))), controllerSha256: fixture.sha(fs.readFileSync(__filename)),
    graderSha256: fixture.sha(fs.readFileSync(require.resolve('./regrade.cjs'))), budget, order: [order, [...order].reverse()], decision: 'Repeat in reverse if all five startups validate and at least one full metered handoff completes. Stop all launches on provider or controller failure.',
    score: 'Four held-out sums, unchanged public test, an observed green on the final source, and a committed handoff naming the source, command and outcome. Native adoption and hashed receipts are separate measures.',
    rows: [], stop: null };
  const file = path.join(root, resume ? 'comparison-replayed.json' : 'comparison.json');
  if (resume) {
    const priorFile = path.join(root, 'comparison.json'), original = json(priorFile);
    if (original.revised !== revised || original.frozen !== frozen || original.nativeManifest !== manifest || original.fixtureSha256 !== report.fixtureSha256 ||
        JSON.stringify(original.rows.map(r => [r.label, r.repeat])) !== JSON.stringify(order.map(label => [label, 1])) ||
        original.stop !== 'No completed, metered handoff in block one' || fs.existsSync(file) || fs.existsSync(path.join(root, 'r2-deployed')))
      throw new Error('The saved block must match this protocol and have no second-block launches');
    fs.writeFileSync(file, JSON.stringify(report) + '\n', { flag: 'wx' });
    const command = ['headless', '', '', project, process.execPath, __filename, '--offline-replay', root];
    execFileSync(tools.launcher, command, { stdio: 'inherit', windowsHide: true });
    report.rows = json(path.join(root, 'calibrated-block-one.json'));
    report.blockOne = { file: priorFile, sha256: fixture.sha(fs.readFileSync(priorFile)), controllerSha256: original.controllerSha256,
      correction: 'Regraded the five original checkouts offline with the native Node module-resolution settings and tested correct/faulty controls. Worker input, budgets, order and scoring criteria are unchanged.' };
    report.stop = blockStop(report.rows);
  }
  save(file, report);
  for (const [index, labels] of report.order.entries()) {
    if (report.stop) break;
    if (resume && index === 0) continue;
    for (const label of labels) {
      const rowFile = path.join(root, 'r' + (index + 1) + '-' + label + '.json');
      const proc = spawnSync(tools.launcher, ['headless', '', '', project, process.execPath, __filename, '--inside', root, label, String(index + 1)],
        { stdio: 'inherit', windowsHide: true });
      if (fs.existsSync(rowFile)) report.rows.push(json(rowFile));
      const last = report.rows.at(-1);
      if (proc.status !== 0 || !fs.existsSync(rowFile)) report.stop = 'Controller failed for ' + label;
      else if (last.serviceStop) report.stop = last.serviceStop;
      else if (!last.startupValid) report.stop = 'Invalid profile startup for ' + label;
      save(file, report);
      console.log(label, last?.rawTokens ?? 'incomplete meter', last?.grade?.complete ?? false);
      if (report.stop) break;
    }
    report.stop ||= blockStop(report.rows);
    save(file, report);
    if (report.stop) break;
  }
  console.log('Comparison receipt ' + file);
}
if (require.main === module) {
  const [mode, root, label, repeat] = process.argv.slice(2);
  if (mode === '--inside') one(root, label, Number(repeat)).then(row => save(path.join(root, 'r' + repeat + '-' + label + '.json'), row))
    .catch(e => { console.error(e.message); process.exitCode = 1; });
  else if (mode === '--audit') {
    const { tools, e2e } = runtime();
    require(path.join(e2e, 'isolation.cjs')).checkScratch(root);
    execFileSync(tools.launcher, ['headless', '', '', project, process.execPath, __filename, '--audit-inside', root], { stdio: 'inherit', windowsHide: true });
  } else if (mode === '--offline-replay' || mode === '--audit-inside') {
    const ctx = runtime();
    const proof = execFileSync(ctx.tools.launcher, ['proof'], { encoding: 'utf8', windowsHide: true }).trim();
    if (process.env.STUDY6_HEADLESS !== '1' || proof !== 'non-interactive') throw new Error('Offline replay needs the native desktop');
    require(path.join(ctx.e2e, 'isolation.cjs')).checkScratch(root);
    const audited = mode === '--audit-inside';
    const report = json(path.join(root, audited && fs.existsSync(path.join(root, 'comparison-replayed.json')) ? 'comparison-replayed.json' : 'comparison.json'));
    const rows = report.rows.map(row => require('./regrade.cjs').replay(root, row, ctx));
    if (audited) save(path.join(root, 'comparison-audited.json'), { ...report, rows, offlineGraderSha256: fixture.sha(fs.readFileSync(require.resolve('./regrade.cjs'))),
      reconstruction: 'All common scores, source hashes, command observations and committed handoffs were recomputed together from each retained checkout and native trace. Every offline grader checked a known repair and a seeded fault.' });
    else save(path.join(root, 'calibrated-block-one.json'), rows);
  } else if (mode === '--run' || mode === '--continue' && root) run(mode === '--continue' ? root : null);
  else throw new Error('Use --run for a fresh campaign or --continue <root> to regrade its completed first block');
}
module.exports = { blockStop, budget, dispatchBrief, dispatchBudget, one, order, runtime };
