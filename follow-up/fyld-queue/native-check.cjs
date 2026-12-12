'use strict';
const fs = require('node:fs');
const path = require('node:path');
const { execFileSync, spawnSync } = require('node:child_process');
const { runtime } = require('./benchmark.cjs');
const { prepare, sha } = require('./fixture.cjs');
const project = path.resolve(__dirname, '../..');

function exercise(input) {
  const { e2e, tools } = runtime();
  const native = require(path.join(e2e, 'profile.cjs'));
  if (process.env.STUDY6_HEADLESS !== '1' || execFileSync(tools.launcher, ['proof'], { encoding: 'utf8', windowsHide: true }).trim() !== 'non-interactive')
    throw new Error('The native worker desktop is required');
  const root = fs.mkdtempSync(path.join(native.ROOT, 'fyld-offline-')), actor = path.join(root, 'case'), home = path.join(actor, 'home');
  fs.mkdirSync(path.join(home, 'tmp'), { recursive: true });
  const canary = path.join(root, 'controller.txt');
  fs.writeFileSync(canary, 'private controller');
  const guard = require(path.join(e2e, 'isolation.cjs')).boundary(actor, tools, canary);
  try {
    const repo = path.join(actor, 'repo'), harness = path.join(actor, 'harness');
    for (const part of ['task-system', 'checks', 'core', 'scripts/lib']) fs.cpSync(path.join(input, part), path.join(harness, part), { recursive: true });
    const cli = path.join(harness, 'task-system/task.js');
    const env = native.cleanEnv({ ...native.isolatedEnv(home), PATH: guard.toolPath, CLAUDE_CODE_SESSION_ID: 'offline-worker',
      STUDY6_REPO_ROOT: repo, STUDY6_WALL_DEADLINE_MS: String(Date.now() + 50000), NODE_OPTIONS: '--preserve-symlinks-main --preserve-symlinks --require=' + tools.stdio });
    guard.profileTemp(home);
    function run(program, ...args) {
      const [wrapped, ...argv] = guard.command(program, args, repo, 'offline');
      const r = spawnSync(wrapped, argv, { cwd: repo, env, encoding: 'utf8', windowsHide: true, timeout: 10000 });
      return { exit: r.status, out: (r.stdout || '').trim(), err: (r.stderr || r.error?.message || '').trim() };
    }
    const task = (...args) => run(tools.node, cli, ...args);
    const ok = r => { if (r.exit !== 0) throw new Error(r.err); return r.out; };
    prepare(repo, (...args) => ok(task(...args)));
    ok(task('queue', 'add', 'Read the calibration', '--id', 'reader', '--waits-on', 'repair:adopted'));
    native.initRepo(repo);
    ok(task('begin', '--from', 'repair', '--files', 'calibrate.cjs,check.cjs'));
    const diagnostic = "const fs=require('node:fs'),r={};for(const [k,f] of [['js',fs.realpathSync],['native',fs.realpathSync.native]]){try{f(process.cwd());r[k]='ok'}catch(e){r[k]=e.code}}console.log(JSON.stringify(r))";
    const paths = JSON.parse(ok(run(tools.node, '-e', diagnostic)));
    const finish = () => task('finish', '--item', 'repair', '--verdict', 'adopted', '--run', 'node', 'check.cjs');
    const red = finish();
    fs.writeFileSync(path.join(repo, 'calibrate.cjs'), 'module.exports=(a,b)=>a+b;\n');
    const green = finish();
    const result = { paths, failedCheck: red.exit, failedMessage: red.err.slice(0, 280), repairedCheck: green.exit,
      repairedMessage: green.err.slice(0, 280), receipt: false, waitsBeforeCommit: null, releasesAfterCommit: null };
    if (green.exit === 0) {
      const row = JSON.parse(fs.readFileSync(path.join(repo, 'task_list/results.jsonl'), 'utf8').trim());
      const bytes = fs.readFileSync(path.join(repo, row.result.path));
      const data = JSON.parse(bytes);
      result.receipt = row.verdict === 'adopted' && sha(bytes) === row.result.sha256 && data.inputs.length === 2 &&
        data.inputs.every(([p, digest]) => sha(fs.readFileSync(path.join(repo, p))) === digest) && /3 passed/.test(data.stdout);
      const before = task('next', 'reader');
      result.waitsBeforeCommit = before.exit !== 0 && /commit/i.test(before.err);
      native.git(repo, 'add', '-A');
      native.git(repo, 'commit', '-qm', 'checked repair');
      const after = task('next', 'reader');
      result.releasesAfterCommit = after.exit === 0 && /Next: reader\b/.test(after.out);
    }
    const log = path.join(repo, 'check-runs.jsonl');
    result.publicPasses = fs.existsSync(log) ? fs.readFileSync(log, 'utf8').trim().split('\n').map(JSON.parse).map(r => r.passed) : [];
    return { ...result, passed: red.exit !== 0 && /Check failed/.test(red.err) && green.exit === 0 && result.receipt &&
      result.waitsBeforeCommit && result.releasesAfterCommit && JSON.stringify(result.publicPasses) === '[false,true]' };
  } finally { guard.dispose(); }
}
if (require.main === module) {
  const [mode, input] = process.argv.slice(2);
  if (mode === '--inside') console.log(JSON.stringify(exercise(input)));
  else {
    const { tools } = runtime();
    const output = execFileSync(tools.launcher, ['headless', '', '', project, process.execPath, __filename, '--inside', path.resolve(input || 'harness')],
      { encoding: 'utf8', windowsHide: true, timeout: 55000 }).trim();
    console.log(output);
    if (mode === '--check' && !JSON.parse(output).passed) process.exitCode = 1;
  }
}
