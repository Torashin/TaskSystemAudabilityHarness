'use strict';
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { execFileSync, spawnSync } = require('node:child_process');
const gp = require('./gpt-profile.cjs');
const profiles = require('./gpt-four-way-profile.cjs');
const { GptSession, price, rates, zero } = require('./gpt-session.cjs');
const { budget, save, trial } = require('./gpt-decision.cjs');
const { PINS } = require('./decision.cjs');
const bench = require('./benchmark.cjs');
const { sha } = require('./fixture.cjs');
const { prompt } = require('./gpt-four-way-workloads.cjs');

const project = path.resolve(__dirname, '../..'), study = path.join(project, 'private/claude-day-benchmark/follow-up');
const arms = ['stock', 'deployed', 'superpowers', 'candidate'], workloads = ['ordinary', 'audit', 'research'];
const ceiling = 3.40, previous = 1.7498506078, reserve = .01, floorMB = 3500;
const read = name => JSON.parse(fs.readFileSync(name, 'utf8'));
const file = name => path.join(profiles.results, name + '.json');
const blank = () => ({ blocks: [], rows: [], invalidAttempts: [] });
const reportFor = w => fs.existsSync(file(w)) ? read(file(w)) : blank();
const kindOf = w => w === 'research' ? 'research' : 'queue';
const label = (w, arm, repeat) => 'r' + repeat + '-' + w + '-' + arm;

function allowance(reports, historical = budget()) {
  let used = Math.max(previous, historical);
  for (const r of reports) {
    for (const row of [...r.rows, ...(r.invalidAttempts || [])]) {
      if (!Number.isFinite(row.usd) || !Number.isFinite(row.inFlightReserveUsd || 0)) throw new Error('Unpriced attempt in four-way ledger');
      used += row.usd + (row.inFlightReserveUsd || 0);
    }
    if (r.blocks.some(b => b.pending)) throw new Error('An unfinished launch needs its saved meter recovered');
  }
  return used;
}

function assertReady(memory = os.freemem() / 2 ** 20, spent = allowance(workloads.map(reportFor))) {
  if (memory < floorMB) throw new Error('RAM pause: ' + Math.floor(memory) + ' MB available, ' + floorMB + ' MB required');
  if (spent >= ceiling - reserve) throw new Error('Cumulative spend ceiling reached');
  return { availableMB: Math.floor(memory), spent };
}

function lock(l, action) {
  const name = path.join(l.root, 'trial.lock'), fd = fs.openSync(name, 'wx');
  fs.writeFileSync(fd, JSON.stringify({ pid: process.pid, at: new Date().toISOString(), campaign: 'four-way' }));
  return Promise.resolve().then(action).finally(() => { fs.closeSync(fd); fs.unlinkSync(name); });
}

function recoverLock(l) {
  const lockFile = path.join(l.root, 'trial.lock');
  if (!fs.existsSync(lockFile)) return;
  const recovering = path.join(l.root, 'four-way-recovery.lock'), fd = fs.openSync(recovering, 'wx');
  try {
    if (!fs.existsSync(lockFile)) return;
    const old = read(lockFile);
    if (old.campaign !== 'four-way' || !Number.isInteger(old.pid) || !old.at) throw new Error('Unrecognized trial lock; preserve it for its owner');
    const alive = pid => { try { process.kill(pid, 0); return true; } catch (e) { if (e.code === 'ESRCH') return false; throw e; } };
    if (alive(old.pid)) throw new Error('Four-way controller is still running with PID ' + old.pid);
    for (const block of workloads.flatMap(w => reportFor(w).blocks.filter(b => b.pending))) {
      const marker = path.join(block.root, 'controller-pid.json');
      if (fs.existsSync(marker) && alive(read(marker).pid)) throw new Error('Native trial is still running');
      const logs = path.join(block.root, 'private-receipts', block.run);
      if (fs.existsSync(logs)) for (const name of fs.readdirSync(logs).filter(n => n.endsWith('.gpt.jsonl'))) {
        const processEvent = fs.readFileSync(path.join(logs, name), 'utf8').split(/\r?\n/).find(line => line.includes('"type":"process"'));
        if (processEvent && alive(JSON.parse(processEvent).pid)) throw new Error('A benchmark app server is still running');
      }
      const check = "$ErrorActionPreference='Stop'; @(Get-CimInstance Win32_Process -Filter \"Name='node.exe' OR Name='isolated-process.exe'\" | Where-Object { $_.CommandLine -and $_.CommandLine.Contains($env:FYLD_PENDING_SCRATCH) }).Count";
      const count = execFileSync('powershell.exe', ['-NoProfile', '-NonInteractive', '-Command', check], { encoding: 'utf8', windowsHide: true,
        env: { ...process.env, FYLD_PENDING_SCRATCH: block.root } }).trim();
      if (count !== '0') throw new Error('Native launcher still holds the pending trial');
    }
    fs.unlinkSync(lockFile);
  } finally { fs.closeSync(fd); fs.unlinkSync(recovering); }
}

function runOrder(repeat) {
  if (![1, 2].includes(repeat)) throw new Error('Repeat must be 1 or 2');
  return repeat === 1 ? arms : [...arms].reverse();
}

function signature(runtime) {
  const files = ['gpt-four-way', 'gpt-four-way-workloads', 'gpt-four-way-starts', 'gpt-four-way-skills', 'gpt-four-way-profile', 'gpt-four-way-grade', 'gpt-decision', 'gpt-profile', 'gpt-session',
    'gpt-rpc', 'gpt-research-identity', 'decision-grade', 'gpt-variant'].map(n => path.join(__dirname, n + '.cjs'));
  files.push(path.join(study, 'study-008/queued.cjs'), path.join(study, 'study-008/queued.json'), path.join(study, 'study-008/mutations.cjs'),
    path.join(runtime.e2e, '../protocol.json'), path.join(runtime.e2e, 'queue-steer.cjs'), path.join(runtime.e2e, 'scenarios.cjs'), file('profiles'), path.join(profiles.results, 'protocol.md'),
    path.join(project, 'harness/checks/prose.cjs'), path.join(project, 'harness/checks/complexity.cjs'), path.join(project, 'harness/checks/linediff.cjs'),
    path.join(project, 'harness/checks/duplicates.cjs'), path.join(project, 'follow-up/study-002/measures/plain_language.cjs'));
  const codexBinary = fs.realpathSync(execFileSync(path.join(process.env.SystemRoot, 'System32/where.exe'), ['codex.exe'], { encoding: 'utf8', windowsHide: true }).trim().split(/\r?\n/)[0]);
  return { model: gp.MODEL, effort: gp.EFFORT, provider: 'openai', codexBinary, codexSha256: profiles.hashFile(codexBinary),
    codex: execFileSync(codexBinary, ['--version'], { encoding: 'utf8', windowsHide: true }).trim(),
    usdPerMillionTokens: rates, nativeManifest: PINS.nativeManifest, promptSha256: { ordinary: sha(prompt('ordinary')), audit: sha(prompt('audit')),
      researchProtocol: sha(JSON.stringify(read(path.join(runtime.e2e, '../protocol.json')).queue)) },
    hashes: Object.fromEntries(files.map(f => [path.relative(project, f).replaceAll('\\', '/'), profiles.hashFile(f)])) };
}

// A stopped host can leave complete role logs before its top-level row is written. Charge all distinct native thread totals once.
function interrupted(block) {
  const logs = path.join(block.root, 'private-receipts', block.run), byThread = new Map(), incomplete = new Set();
  let requests = 0;
  if (fs.existsSync(logs)) for (const name of fs.readdirSync(logs).filter(n => n.endsWith('.gpt.jsonl'))) {
    let thread = name, active = new Set(), sawEnd = false;
    const records = fs.readFileSync(path.join(logs, name), 'utf8').split(/\r?\n/).filter(Boolean);
    for (const [i, line] of records.entries()) {
      let e;
      try { e = JSON.parse(line); } catch (err) { if (i !== records.length - 1) throw err; break; }
      if (e.type === 'startup') thread = e.thread || name;
      if (e.type === 'sent') sawEnd = false;
      if (e.type === 'turn-start') active.add(e.id);
      if (e.type === 'usage') {
        const key = e.thread || thread, old = byThread.get(key);
        if (!old || e.cumulative.total > old.total) byThread.set(key, e.cumulative);
        requests++;
      }
      if (e.type === 'turn-end') { active.delete(e.id); sawEnd = true; }
    }
    if (active.size || (!sawEnd && records.some(line => line.includes('"type":"sent"')))) incomplete.add(thread);
  }
  const tokens = zero();
  for (const t of byThread.values()) for (const k of Object.keys(tokens)) tokens[k] += t[k];
  return { run: block.run, root: block.root, arm: block.arm, repeat: block.repeat, status: 'launch interrupted', startupValid: false,
    requests, tokens, usd: price(tokens), inFlightReserveUsd: incomplete.size * reserve, meterComplete: false };
}

function settle(report, block, row) {
  block.pending = false;
  const retainedDeadline = row.stop === 'wall limit' && row.startupValid && row.roles?.worker && row.receiptSha256;
  if (retainedDeadline) { row.retainedDeadline = true; report.rows.push(row); }
  else if (row.startupValid && !row.error && row.receiptSha256 && row.roles?.worker && (row.workload === 'research' || row.jobs?.length === 3)) report.rows.push(row);
  else (report.invalidAttempts ||= []).push(row);
}

function preserve(block, row) {
  const saved = path.join(project, 'private/four-way-benchmark/runs');
  const output = path.join(saved, block.run + '-' + path.basename(block.root) + '.tar.gz');
  fs.mkdirSync(saved, { recursive: true });
  if (!fs.existsSync(output)) {
    const entries = [block.run + '/repo', 'private-receipts/' + block.run, block.run + '.json', 'row.json'].filter(n => fs.existsSync(path.join(block.root, n)));
    if (!entries.length) return;
    const tmp = output + '.' + process.pid + '.tmp';
    execFileSync(path.join(process.env.SystemRoot, 'System32/tar.exe'), ['-czf', tmp, '-C', block.root, ...entries], { windowsHide: true });
    fs.renameSync(tmp, output);
  }
  block.archive = { path: path.relative(project, output).replaceAll('\\', '/'), sha256: profiles.hashFile(output), bytes: fs.statSync(output).size };
  if (row.receiptSha256) {
    const receipt = path.join(block.root, row.receipt);
    if (profiles.hashFile(receipt) !== row.receiptSha256) throw new Error('Raw trial receipt changed for ' + block.run);
    const dest = path.join(profiles.results, 'receipts', path.basename(block.root));
    fs.mkdirSync(dest, { recursive: true });
    fs.copyFileSync(receipt, path.join(dest, row.receipt));
    block.receipt = path.relative(profiles.results, path.join(dest, row.receipt)).replaceAll('\\', '/');
  }
}

function recover(w) {
  const report = reportFor(w);
  for (const block of report.blocks.filter(b => b.pending)) {
    const row = path.join(block.root, 'row.json');
    const result = fs.existsSync(row) ? read(row) : interrupted(block);
    preserve(block, result);
    settle(report, block, result);
    save(file(w), report);
  }
}

function denial(l, arm, cwd, thread) {
  if (!gp.hasFyld(arm)) return null;
  const p = l.four[arm], event = 'PreToolUse';
  const env = { ...gp.environment(l), HOME: p.home, USERPROFILE: p.home, CODEX_THREAD_ID: thread };
  const run = patch => {
    const value = { hook_event_name: event, session_id: thread, cwd, tool_name: 'apply_patch', tool_input: { patch } };
    const raw = execFileSync(process.execPath, [path.join(p.harness, 'tools/dispatch.cjs'), 'codex', event],
      { input: JSON.stringify(value), encoding: 'utf8', windowsHide: true, cwd, env });
    return raw.trim() ? JSON.parse(raw).hookSpecificOutput : null;
  };
  const result = run('*** Begin Patch\n*** Add File: over_limit.cjs\n' + Array.from({ length: 801 }, (_, i) => '+// ' + i).join('\n') + '\n*** End Patch');
  if (result?.permissionDecision !== 'deny' || !result.permissionDecisionReason || fs.existsSync(path.join(cwd, 'over_limit.cjs'))) throw new Error(arm + ' did not deny the over-limit patch');
  const cli = path.join(p.harness, 'task-system/task.js');
  execFileSync(process.execPath, ['--require', path.join(__dirname, 'gpt-research-identity.cjs'), cli, 'begin', 'Probe native thread ownership',
    '--files', 'a.cjs,b.cjs', '--goal', 'Check the staged hook', '--plan', '1. Probe two declared files'], { cwd, env, windowsHide: true });
  const pair = second => '*** Begin Patch\n*** Add File: a.cjs\n+module.exports = 1;\n*** Add File: ' + second + '\n+module.exports = 2;\n*** End Patch';
  const allowed = run(pair('b.cjs'))?.permissionDecision !== 'deny';
  const outside = run(pair('outside.cjs'))?.permissionDecision === 'deny';
  if (!allowed || (arm === 'candidate' && !outside)) throw new Error(arm + ' failed the native thread task scope probe');
  return { event, realDispatcher: true, syntheticToolRequest: true, allow: false, reason: result.permissionDecisionReason, scope: { covered: allowed, outsideDenied: outside }, commandSha256: p.dispatcherSha256 };
}

async function preflight(l, arm) {
  if (!arms.includes(arm)) throw new Error('Unknown profile');
  if (['deployed', 'stock'].includes(arm) && !fs.existsSync(file('profiles'))) profiles.stageDeployed(l);
  else profiles.load(l);
  const scratch = fs.mkdtempSync(path.join(l.root, 'four-way/check-')), cwd = path.join(scratch, 'fixture');
  execFileSync('git', ['init', '-q', cwd], { windowsHide: true });
  const s = { location: l, latest: new Map(), log: scratch, kind: 'queue', stopAll() {} };
  const role = new GptSession(s, 'preflight', cwd, arm);
  try {
    await role.serial;
    if (role.error || !role.startup?.valid) throw new Error(role.error || 'Missing startup receipt');
    const denied = denial(l, arm, cwd, role.profile.thread);
    const record = { model: gp.MODEL, at: new Date().toISOString(), startup: role.startup, denial: denied, modelTurns: role.results.length, tokens: role.meter.tokens };
    if (record.tokens.total || record.modelTurns) throw new Error('Profile preflight unexpectedly used a model');
    const f = file('preflight'), previous = fs.existsSync(f) ? read(f) : {};
    save(f, { ...previous, [arm]: record });
    console.log(arm, role.startup.skills.length, 'skills;', role.startup.hooks.length, 'trusted hooks; preflight passed');
  } finally {
    await role.close(); profiles.activate(l, 'stock');
    if (Object.hasOwn(l.four, 'fundedSkillSetting')) await require('./gpt-four-way-skills.cjs').restore(l);
  }
}

async function trustedBeforeLaunch(l, arm) {
  if (!gp.hasFyld(arm)) return;
  profiles.activate(l, arm);
  const cwd = l.four[arm].home, opt = gp.options(l, cwd, arm, 'trust-review', false), client = new gp.Client(opt.args, opt.spawn);
  try {
    await client.initialize();
    const found = (await client.call('hooks/list', { cwds: [cwd] })).data[0];
    const names = ['sessionStart', 'userPromptSubmit', 'preToolUse', 'stop'];
    if (found.errors.length || found.hooks.length !== names.length || !names.every(n => found.hooks.some(h => h.eventName === n &&
        h.enabled && h.trustStatus === 'trusted' && path.resolve(h.sourcePath) === path.join(l.profile, 'hooks.json')))) {
      throw new Error('Native hook approval needed for ' + arm + '. Run --review ' + arm + ' and review these commands in /hooks before continuing.');
    }
  } finally { await client.close(); }
}

async function run(l, w, requested, repeat) {
  if (!workloads.includes(w) || !requested.length || requested.some(a => !arms.includes(a))) throw new Error('Unknown four-way workload or arm');
  profiles.load(l);
  const checks = read(file('preflight'));
  if ([...new Set([...requested, 'stock'])].some(a => !checks[a]?.startup?.valid || gp.hasFyld(a) && !checks[a].denial)) throw new Error('The requested profile and stock reader must pass their native preflights');
  for (const name of workloads) recover(name);
  const runtime = bench.runtime(), native = require(path.join(runtime.e2e, 'profile.cjs'));
  require(path.join(study, 'study-009/four-runner.cjs')).validateNativeCopy(runtime.stage, PINS.nativeManifest);
  const sig = signature(runtime), frozen = file('protocol');
  if (!fs.existsSync(frozen)) save(frozen, sig);
  if (JSON.stringify(read(frozen)) !== JSON.stringify(sig)) throw new Error('Frozen four-way protocol or controller changed');
  const report = reportFor(w), order = runOrder(repeat);
  for (const arm of requested) {
    if (repeat === 2 && !arms.every(a => report.rows.some(r => r.arm === a && r.repeat === 1))) throw new Error('Finish the first order before the reverse');
    const next = order.find(a => !report.rows.some(r => r.repeat === repeat && r.arm === a));
    if (arm !== next) throw new Error('Next ' + w + ' arm is ' + (next || 'none'));
    await trustedBeforeLaunch(l, arm);
    const ready = assertReady(), root = fs.mkdtempSync(path.join(native.ROOT, 'fyld-four-'));
    const block = { kind: kindOf(w), workload: w, arm, repeat, run: label(w, arm, repeat), root, spentBefore: ready.spent,
      availableMB: ready.availableMB, pending: true, at: new Date().toISOString() };
    report.blocks.push(block);
    save(file(w), report);
    const exe = spawnSync(runtime.tools.launcher, ['headless', '', '', project, process.execPath, __filename,
      '--inside', w, arm, String(repeat), root, String(ready.spent)], { windowsHide: true, stdio: 'inherit',
      env: { ...process.env, PATH: path.dirname(sig.codexBinary) + path.delimiter + process.env.PATH } });
    const rowFile = path.join(root, 'row.json'), row = fs.existsSync(rowFile) ? read(rowFile) : interrupted(block);
    preserve(block, row);
    settle(report, block, row);
    save(file(w), report);
    console.log(w, arm, repeat, row.status, row.requests, row.tokens.total, row.stop || '');
    if (exe.error || exe.status !== 0 || !report.rows.includes(row) || row.stop === 'spend ceiling') throw new Error(exe.error?.message || row.error || row.stop || 'Incomplete launch');
    execFileSync(process.execPath, [path.join(__dirname, 'decision-grade.cjs'), '--four-way'], { stdio: 'inherit', windowsHide: true });
  }
}

async function main(argv) {
  const [action, a, b, c, root, spent] = argv, l = gp.location();
  if (action === '--inside') {
    const ctx = bench.runtime(), native = require(path.join(ctx.e2e, 'isolation.cjs'));
    native.checkScratch(root);
    const amount = Number(spent);
    const block = reportFor(a).blocks.find(bk => bk.pending && bk.root === root && bk.run === label(a, b, Number(c)));
    if (!block || !Number.isFinite(amount) || block.spentBefore !== amount) throw new Error('Missing pending prepaid block');
    save(path.join(root, 'controller-pid.json'), { pid: process.pid });
    assertReady(os.freemem() / 2 ** 20, amount);
    const expectedInventory = Object.fromEntries(Object.entries(read(file('preflight'))).map(([k, v]) => [k, v.startup.skillInventorySha256]));
    const row = await trial(kindOf(a), b, Number(c), root, amount, { workload: a, ceiling, reserve, expectedInventory });
    save(path.join(root, 'row.json'), row);
    return;
  }
  if (action === '--recover') recoverLock(l);
  return lock(l, async () => {
    if (action === '--stage-deployed') { profiles.stageDeployed(l); profiles.activate(l, 'deployed'); console.log('Review the frozen deployed hooks in ' + l.profile); }
    else if (action === '--prepare') { await profiles.prepare(l, a); console.log('Prepared immutable four-way profile bindings'); }
    else if (action === '--check') await preflight(l, a);
    else if (action === '--review' && gp.hasFyld(a)) { profiles.load(l); profiles.activate(l, a); console.log('Review the four native hook commands in ' + l.profile); }
    else if (action === '--run') await run(l, a, b.split(','), Number(c));
    else if (action === '--recover') {
      for (const w of workloads) recover(w);
      if (fs.existsSync(file('profiles'))) { profiles.load(l); await require('./gpt-four-way-skills.cjs').restore(l); }
      console.log('Cumulative reserved USD', allowance(workloads.map(reportFor)));
    }
    else throw new Error('Use --prepare <commit>, --review <arm>, --check <arm>, --run <ordinary|audit|research> <arms> <1|2>, or --recover');
  });
}

if (require.main === module) main(process.argv.slice(2)).catch(e => { console.error(e.message); process.exitCode = 1; });
module.exports = { allowance, arms, assertReady, interrupted, label, main, runOrder, settle };
