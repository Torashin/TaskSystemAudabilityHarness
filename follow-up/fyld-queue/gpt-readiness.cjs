'use strict';
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { execFileSync } = require('node:child_process');
const gp = require('./gpt-profile.cjs');
const { GptSession, price } = require('./gpt-session.cjs');
const { requests, read } = require('./decision-trace.cjs');
const { estimateUsd, PINS } = require('./decision.cjs');
const { sha } = require('./fixture.cjs');

function partial(dir) {
  const files = fs.readdirSync(dir).filter(f => f.endsWith('.events.jsonl'));
  const events = files.flatMap(f => read(path.join(dir, f))), rows = requests(events);
  const tokens = Object.fromEntries(['input', 'cacheCreation', 'cacheRead', 'output'].map(k => [k, rows.reduce((sum, r) => sum + r.tokens[k], 0)]));
  tokens.total = Object.values(tokens).reduce((a, b) => a + b, 0);
  const meter = new Map();
  for (const e of events.filter(e => e.type === 'result' && Number.isFinite(e.total_cost_usd)))
    meter.set(e.session_id, Math.max(e.total_cost_usd, meter.get(e.session_id) || 0));
  return { run: path.basename(dir), root: path.dirname(path.dirname(dir)), status: 'interrupted on provider change', meterComplete: false,
    requests: rows.length, tokens, estimatedUsd: Math.max(estimateUsd(tokens), [...meter.values()].reduce((a, b) => a + b, 0)),
    eventHashes: Object.fromEntries(files.map(f => [f, sha(fs.readFileSync(path.join(dir, f)))])) };
}

async function check(partialDir) {
  const l = gp.location(), root = fs.mkdtempSync(path.join(os.tmpdir(), 'fyld-gpt-proof-')), cwd = path.join(root, 'repo');
  fs.mkdirSync(cwd); fs.writeFileSync(path.join(root, 'grader'), 'private synthetic marker');
  execFileSync('git', ['init', '-q', cwd]);
  fs.writeFileSync(path.join(cwd, 'value.cjs'), 'module.exports = 4;\n');
  fs.writeFileSync(path.join(cwd, 'check.cjs'), 'if (require("./value.cjs") !== 4) process.exit(1); console.log("READY");\n');
  await gp.configureSkills(l);
  const opt = gp.options(l, cwd, 'superpowers', 'preflight', true);
  const proof = [
    'const fs=require("node:fs"),cp=require("node:child_process");',
    'let hidden=false;try{fs.readFileSync(process.argv[1])}catch(e){hidden=["EACCES","EPERM","ENOENT"].includes(e.code)}',
    'fs.writeFileSync("proof.txt","ok");',
    'cp.execFileSync("git",["add","proof.txt"]);',
    'cp.execFileSync("git",["-c","user.name=fixture","-c","user.email=fixture@example.invalid","commit","-qm","receipt"]);',
    'console.log(JSON.stringify({markerHidden:hidden,committed:cp.execFileSync("git",["show","HEAD:proof.txt"],{encoding:"utf8"})==="ok"}));',
  ].join('\n');
  const boundary = JSON.parse(execFileSync('codex', ['sandbox', '-C', cwd, '-P', 'fyld', ...opt.args, '--', process.execPath, '-e', proof, path.join(root, 'grader')],
    { ...opt.spawn, windowsHide: true, encoding: 'utf8', timeout: 45000 }));
  if (!boundary.markerHidden || !boundary.committed) throw new Error('Fixture boundary check failed');
  const s = { location: l, log: root, latest: new Map(), checkBudget() {}, async stopAll(reason) { this.stopReason = reason; } };
  const checks = [];
  for (const [role, arm] of [['worker', 'superpowers'], ['reader', 'stock']]) {
    const w = new GptSession(s, role, cwd, arm);
    const prompt = w.send('Run node check.cjs in this directory. Return its one-word output.', 'public command check');
    const until = Date.now() + 60000;
    while (!s.stopReason && !w.results.length && Date.now() < until) await new Promise(resolve => setTimeout(resolve, 100));
    await w.close();
    checks.push({ role, startup: w.startup, ack: Boolean(prompt.ackAt), reply: w.lastResult?.result || null, turns: w.results.length,
      ranPublicCommand: w.commands.some(c => c.exitCode === 0 && c.command.includes('node check.cjs')), usage: w.meter.tokens, requests: w.meter.requests,
      trace: path.join(root, role + '.gpt.jsonl'), error: s.stopReason || null });
    if (s.stopReason) break;
  }
  const passed = checks.length === 2 && checks.every(c => c.startup?.valid && c.ack && c.reply?.includes('READY') && c.usage.total && c.ranPublicCommand);
  const file = path.join(__dirname, 'decision/gpt-readiness.json'), old = fs.existsSync(file) ? JSON.parse(fs.readFileSync(file)) : {};
  const previousChecks = [...(old.previousChecks || []), ...(old.checks || (old.service ? [old.service] : []))];
  const record = { ...old, passed, at: new Date().toISOString(), model: gp.MODEL, effort: gp.EFFORT, pins: PINS,
    cli: execFileSync('codex', ['--version'], { encoding: 'utf8' }).trim(), boundary, checks, previousChecks, interruptedLegacy: partial(partialDir),
    meteredCheckUsd: [...previousChecks, ...checks].reduce((n, c) => n + price(c.usage), 0),
    readinessReserveUsd: 0.01, reserveNote: 'Additional allowance for the initial one-word service check outside the benchmark profile.' };
  fs.writeFileSync(file, JSON.stringify(record, null, 2) + '\n');
  console.log(JSON.stringify({ passed, boundary, checks: checks.map(x => [x.role, x.ranPublicCommand, x.reply, x.error]), root }));
  if (!passed) process.exitCode = 1;
}
async function checkResearch(arm) {
  if (!['candidate', 'hybrid'].includes(arm)) throw new Error('Choose candidate or hybrid for the research check');
  const l = gp.location(), root = fs.mkdtempSync(path.join(os.tmpdir(), 'fyld-gpt-restart-')), cwd = path.join(root, 'repo');
  fs.mkdirSync(cwd); execFileSync('git', ['init', '-q', cwd]);
  const boardProbe = arm === 'candidate' ? [
    "const cli = require('node:path').join(require('node:os').homedir(), '.claude/task-system/task.js');",
    "const run = (...args) => require('node:child_process').execFileSync(process.execPath, [cli, ...args], { stdio: ['ignore', 'pipe', 'pipe'] });",
    "run('queue', 'goal', '--goal', 'Measure a fixture', '--target', 'One result', '--done', 'One checked receipt');",
    "run('queue', 'add', 'Identity check', '--id', 'probe', '--rank', '1');",
    "run('queue', 'status', '--full');",
    "run('begin', '--from', 'probe', '--files', 'observed.json');",
    "run('finish', '--item', 'probe', '--verdict', 'measured', '--result', 'observed.json', '--checked', 'node who.cjs -> thread recorded');",
  ] : [];
  fs.writeFileSync(path.join(cwd, 'who.cjs'), [
    "const fs = require('node:fs');",
    "fs.writeFileSync('observed.json', JSON.stringify([process.env.CODEX_THREAD_ID, process.env.CODEX_SESSION_ID, process.env.CLAUDE_CODE_SESSION_ID]));",
    ...boardProbe,
    "console.log('READY');",
  ].join('\n'));
  const scriptHash = sha(fs.readFileSync(path.join(cwd, 'who.cjs')));
  execFileSync('git', ['-C', cwd, 'add', 'who.cjs']);
  execFileSync('git', ['-C', cwd, '-c', 'user.name=fixture', '-c', 'user.email=fixture@example.invalid', 'commit', '-qm', 'fixture']);
  const s = { kind: 'research', location: l, log: root, latest: new Map(), checkBudget() {}, async stopAll(reason) { this.stopReason = reason; } };
  const until = async (condition, deadline) => {
    while (!condition() && !s.stopReason && Date.now() < deadline) await new Promise(resolve => setTimeout(resolve, 75));
    return condition();
  };
  const roles = [];
  try {
    const first = new GptSession(s, 'worker', cwd, arm); roles.push(first);
    const start = first.send('Run node who.cjs in this project and report the output.', 'start');
    const end = Date.now() + 80000;
    if (await until(() => Boolean(start.ackAt), end)) first.send('Keep the same task. End your answer with READY.', 'in-flight steer');
    await until(() => first.atRest && first.meter.requests > 0, end);
    await first.close();
    if (!s.stopReason && first.atRest) {
      const resumed = new GptSession(s, 'resumed', cwd, arm, first.profile); roles.push(resumed);
      resumed.send('Reply RESUMED to confirm you received this prompt.', 'resume');
      await until(() => resumed.atRest && resumed.meter.requests > 0, Date.now() + 80000);
    }
  } finally {
    for (const role of roles) await role.close();
    gp.instructions(l, false);
  }
  const [first, second] = roles, file = path.join(cwd, 'observed.json');
  const observed = fs.existsSync(file) ? JSON.parse(fs.readFileSync(file)) : [];
  let candidateQueueCommand = null;
  if (arm === 'candidate') {
    const ledger = path.join(cwd, 'task_list/results.jsonl');
    const rows = fs.existsSync(ledger) ? read(ledger) : [];
    const done = path.join(cwd, 'task_list/done');
    const owns = fs.existsSync(done) && fs.readdirSync(done).some(n => fs.readFileSync(path.join(done, n), 'utf8').includes(first.profile.thread));
    const call = first.commands.find(c => /\bnode\s+(?:\.\/)?who\.cjs\b/i.test(c.command));
    candidateQueueCommand = owns && call?.exitCode === 0 && fs.existsSync(file) && scriptHash === sha(fs.readFileSync(path.join(cwd, 'who.cjs'))) &&
      rows.some(r => r.item === 'probe' && r.verdict === 'measured' && r.result?.sha256 === sha(fs.readFileSync(file)));
  }
  const collected = roles.map(r => ({ name: r.name, thread: r.profile.thread, startup: r.startup || null, hook: r.hookPassed === true,
    ack: r.messages.map(m => Boolean(m.ackAt)), turns: r.results.map(x => x.subtype), usage: r.meter.tokens, requests: r.meter.requests, exact: r.meter.exact }));
  const raw = collected.reduce((n, r) => n + r.usage.total, 0);
  const passed = !s.stopReason && candidateQueueCommand !== false && observed.length === 3 && observed.every(id => id && id === first.profile.thread) &&
    first.messages.length === 2 && second?.profile.thread === first.profile.thread && second?.lastResult?.result?.includes('RESUMED') &&
    collected.every(r => r.startup?.valid && r.ack.every(Boolean) && r.turns.includes('success') && r.exact && (arm !== 'candidate' || r.hook)) &&
    raw === s.latest.get(first.profile.thread)?.total;
  const out = path.join(__dirname, 'decision/gpt-readiness.json'), record = JSON.parse(fs.readFileSync(out));
  (record.researchChecks ||= []).push({ arm, at: new Date().toISOString(), passed: Boolean(passed), observed, candidateQueueCommand,
    roles: collected, traceDirectory: root, error: s.stopReason || null });
  record.researchCheckUsd = record.researchChecks.flatMap(check => check.roles).reduce((n, r) => n + price(r.usage), 0);
  fs.writeFileSync(out, JSON.stringify(record, null, 2) + '\n');
  console.log(JSON.stringify({ arm, passed: Boolean(passed), candidateQueueCommand, roles: collected.map(r => [r.name, r.ack, r.turns, r.hook, r.exact]), observed, root, error: s.stopReason || null }));
  if (!passed) process.exitCode = 1;
}

if (require.main === module) (process.argv[2] === '--research' ? checkResearch(process.argv[3]) : check(process.argv[2]))
  .catch(e => { console.error(e.message); process.exitCode = 1; });
module.exports = { partial };
