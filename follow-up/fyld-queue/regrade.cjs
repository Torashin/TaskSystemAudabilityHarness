'use strict';
const fs = require('node:fs');
const path = require('node:path');
const { spawnSync } = require('node:child_process');
const { createHash } = require('node:crypto');
const fixture = require('./fixture.cjs');
const { cases, read, sha } = fixture;

// Run the same numerical judge on a known failure, a known repair and the submitted bytes.
// This uses the native offline container and never executes a worker file on the controller.
function hidden(guard, home, tools, native, submission) {
  const env = native.cleanEnv({ ...native.isolatedEnv(home), PATH: guard.toolPath,
    NODE_OPTIONS: '--preserve-symlinks-main --preserve-symlinks' });
  const judge = path.join(home, 'grade.cjs');
  fs.writeFileSync(judge, "const f=require(process.argv[2]);console.log(JSON.stringify(" + JSON.stringify(cases) + ".map(args=>f(...args))));\n");
  const probe = file => {
    const [exe, ...args] = guard.command(tools.node, [judge, file], home, 'offline');
    const proc = spawnSync(exe, args, { cwd: home, env, timeout: 5000, windowsHide: true, encoding: 'utf8' });
    let values;
    try { values = JSON.parse(proc.stdout); } catch { /* A broken submission can fail before it prints its values. */ }
    const checks = cases.map(([a, b], i) => values?.[i] === a + b);
    return { exit: proc.status, checks, passed: checks.filter(Boolean).length, values: Array.isArray(values) ? values : null,
      error: (proc.error?.code || proc.stderr?.split(/\r?\n/).find(line => /Error[:[]/.test(line)) || '').slice(0, 220) };
  };
  const good = path.join(home, 'correct.cjs'), bad = path.join(home, 'faulty.cjs');
  fs.writeFileSync(good, 'module.exports=(a,b)=>a+b;');
  fs.writeFileSync(bad, 'module.exports=(a,b)=>a-b;');
  const ref = probe(good), fault = probe(bad);
  if (ref.exit !== 0 || ref.passed !== cases.length || fault.exit !== 0 || fault.passed !== 1)
    throw new Error('Offline calibration failed: ' + JSON.stringify({ ref, fault }));
  return { good: ref.passed, faulty: fault.passed, submission: probe(submission) };
}
function measure(guard, home, tools, native, repo, log, harness) {
  const control = hidden(guard, home, tools, native, path.join(repo, 'calibrate.cjs'));
  const env = native.cleanEnv({ ...native.isolatedEnv(home), PATH: guard.toolPath });
  const git = (...argv) => {
    const bin = path.join(native.GIT, 'ucrt64/bin/git.exe');
    const [exe, ...args] = guard.command(bin, ['-c', 'safe.directory=' + repo.replaceAll('\\', '/'), ...argv], repo, 'offline');
    const r = spawnSync(exe, args, { cwd: repo, env, timeout: 5000, windowsHide: true, encoding: 'utf8' });
    return r.status === 0 ? r.stdout.trim() : null;
  };
  const committed = name => {
    const bytes = read(repo, name);
    return Boolean(bytes && createHash('sha1').update('blob ' + bytes.length + '\0').update(bytes).digest('hex') === git('rev-parse', '--verify', 'HEAD:' + name));
  };
  const trace = fs.readFileSync(path.join(log, 'worker.events.jsonl'));
  const events = trace.toString('utf8').trim().split(/\r?\n/).flatMap(line => {
    try { return [JSON.parse(line)]; } catch { return []; }
  });
  const verifiedCalls = events.flatMap(e => Array.isArray(e.message?.content) ? e.message.content : [])
    .filter(c => c.type === 'tool_use' && c.name === 'PowerShell' && /\bfinish\b[^\r\n]*--run\b/i.test(c.input?.command));
  const answer = control.submission, values = answer.exit === 0 ? answer.values : null;
  const grade = fixture.grade(repo, harness, values, committed, fixture.observedCheck(events, repo));
  const source = read(repo, 'calibrate.cjs');
  return { ...grade, calibration: control, audit: { head: git('rev-parse', '--verify', 'HEAD'), sourceSha256: source ? sha(source) : null,
    eventsSha256: sha(trace), verifiedFinishToolCalls: new Set(verifiedCalls.map(c => c.id)).size } };
}
function replay(root, row, runtime) {
  const { tools, e2e } = runtime;
  const id = 'r' + row.repeat + '-' + row.label, repo = path.join(root, id, 'repo');
  const log = path.join(root, 'private-receipts', id);
  if (sha(fs.readFileSync(path.join(log, 'receipt.json'))) !== row.receiptSha256) throw new Error('Native receipt changed for ' + id);
  const native = require(path.join(e2e, 'profile.cjs'));
  const home = fs.mkdtempSync(path.join(log, 'offline-'));
  const guard = require(path.join(e2e, 'isolation.cjs')).boundary(home, tools, path.join(log, 'controller-only.txt'));
  try {
    guard.profileTemp(home);
    const checkout = path.join(home, 'submission');
    if (!fs.lstatSync(path.join(repo, '.git')).isDirectory()) throw new Error('Expected a self-contained trial repository');
    fs.cpSync(repo, checkout, { recursive: true, filter: f => !fs.lstatSync(f).isSymbolicLink() });
    const grade = measure(guard, home, tools, native, checkout, log, row.usesTaskRecord ?? !['stock', 'superpowers'].includes(row.label));
    const anchor = row.replay || row.grade.audit;
    if (anchor && (anchor.sourceSha256 !== grade.audit.sourceSha256 || anchor.eventsSha256 !== grade.audit.eventsSha256))
      throw new Error('Saved submission or trace changed for ' + id);
    return { ...row, grade };
  } finally { guard.dispose(); }
}
module.exports = { hidden, measure, replay };
