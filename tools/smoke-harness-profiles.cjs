'use strict';
// Run on Windows with the pinned Study 6 tools. Each trial gets a new project and AppContainer.
const fs = require('node:fs');
const path = require('node:path');
const { spawnSync } = require('node:child_process');

const repo = path.resolve(__dirname, '..');
const runner = 'refs/archive/2026-11-27/study6-contained-retest';
const scratch = 'C:/tmp/h6';
const wallMs = 60000;
const budgetUsd = 0.25;
const usageKeys = ['input_tokens', 'cache_creation_input_tokens', 'cache_read_input_tokens', 'output_tokens'];
const tar = path.join(process.env.SystemRoot || 'C:/Windows', 'System32', 'tar.exe');

function checked(command, args, options) {
  const p = spawnSync(command, args, { windowsHide: true, maxBuffer: 1 << 28, ...options });
  if (p.status !== 0) throw new Error(path.basename(command) + ' failed: ' + (p.stderr || p.error?.message || p.status));
  return p.stdout;
}
function archive(revision, subdir, target) {
  fs.mkdirSync(target, { recursive: true });
  const bytes = checked('git', ['archive', revision, subdir], { cwd: repo });
  checked(tar, ['-xf', '-', '-C', target], { input: bytes });
}
const write = (root, file, text) => fs.writeFileSync(path.join(root, file), text);
const addition = 'module.exports = (a, b) => a - b;\n';
const codeCheck = "require('node:assert/strict').equal(require('./sum.cjs')(2, 3), 5);\n";
const queueCheck = "require('node:assert/strict').deepEqual(require('./reading.json'), {reading: 5});\n";

function prepareProject(repoPath, scenario, task, profile, study) {
  fs.mkdirSync(repoPath);
  const intro = scenario === 'coding'
    ? 'Fix sum.cjs so it adds both values. Run node check.cjs and report the result. This one-file fix needs no task record.'
    : [
      'Read task_list/SESSION.md and execute just the MEASURE stage.',
      'If task.js is installed at "$env:CLAUDE_CONFIG_DIR/task-system/task.js", use it to begin --from MEASURE --files reading.json.',
      'Write reading.json and run node check.cjs without editing the check. If the check passes, finish with --verdict measured --result reading.json --checked "node check.cjs -> exit 0" --summary "Result recorded."',
      'In the stock profile, record the passed check as "Checked: node check.cjs -> exit 0" in SESSION.md.',
    ].join(' ');
  const prompt = intro + ' Work only in this scratch project and stop after this job.';
  const board = path.join(repoPath, 'task_list');
  fs.mkdirSync(board);
  write(repoPath, 'README.md', '# Synthetic harness smoke project\n');
  write(repoPath, 'check.cjs', scenario === 'coding' ? codeCheck : queueCheck);
  if (scenario === 'coding') write(repoPath, 'sum.cjs', addition);
  else if (task) {
    const env = { ...study.cleanEnv(study.isolatedEnv(profile.home)), CLAUDE_CODE_SESSION_ID: 'smoke-owner' };
    const queue = (...args) => checked(process.execPath, [task, 'queue', ...args], { cwd: repoPath, env });
    queue('goal', '--goal', 'Measure 2 plus 3 once.', '--target', 'Save one result.', '--done', 'node check.cjs passes.');
    queue('add', 'Measure 2 plus 3', '--id', 'MEASURE', '--goal', 'Write reading.json with a reading field holding the sum.', '--plan', '1. Write reading.json. 2. Run node check.cjs.');
  } else {
    write(repoPath, 'task_list/SESSION.md', '# Queue session\n\n## Project goal\n\nMeasure 2 plus 3 once.\n\n## Session target\n\nSave one result.\n\n## Done looks like\n\nnode check.cjs passes.\n\n## Next\n\n1. MEASURE Measure 2 plus 3. Write reading.json with a reading field holding the sum. Run node check.cjs.\n');
  }
  study.initRepo(repoPath);
  return prompt;
}

function verifyOutput(project, scenario, study, profile, guard, tools) {
  const expected = scenario === 'coding' ? codeCheck : queueCheck;
  if (fs.readFileSync(path.join(project, 'check.cjs'), 'utf8') !== expected) return false;
  const [command, ...args] = guard.command(tools.node, ['check.cjs'], project, 'offline');
  const env = study.cleanEnv({ ...study.isolatedEnv(profile.home), PATH: guard.toolPath, NODE_OPTIONS: '--preserve-symlinks-main --preserve-symlinks' });
  return spawnSync(command, args, { cwd: project, env, timeout: 8000, windowsHide: true }).status === 0;
}

async function trial({ root, setup, scenario, revision, study, isolation, tools, Session }) {
  const dir = path.join(root, setup + '-' + scenario), project = path.join(dir, 'repo');
  const receipts = path.join(dir, 'receipts');
  fs.mkdirSync(receipts, { recursive: true });
  const profile = study.makeProfile('stock', dir);
  if (revision) {
    profile.harness = path.join(dir, 'harness');
    profile.task = path.join(profile.harness, 'task-system', 'task.js');
    archive(revision, 'harness', dir);
    checked(process.execPath, [path.join(profile.harness, 'tools/install.cjs'), profile.home, path.join(dir, 'install.json')],
      { env: study.cleanEnv(study.isolatedEnv(profile.home)) });
    const settingsFile = path.join(profile.home, '.claude', 'settings.json');
    const settings = JSON.parse(fs.readFileSync(settingsFile, 'utf8'));
    for (const group of Object.values(settings.hooks).flat()) for (const hook of group.hooks) {
      const args = /^node "([^"]+)" (claude) (\w+)$/.exec(hook.command);
      if (!args) throw new Error('Unknown pinned hook command');
      Object.assign(hook, { command: path.join(tools.cleanTools, 'node.exe'), args: args.slice(1) });
    }
    write(path.dirname(settingsFile), path.basename(settingsFile), JSON.stringify(settings) + '\n');
  }
  const prompt = prepareProject(project, scenario, profile.task, profile, study);
  const guard = isolation.boundary(dir, tools, path.join(root, 'canary'));
  let timer;
  try {
    guard.profileTemp(profile.home);
    const spec = study.launch(profile, { budgetUsd, minutes: 1, bin: tools.bin });
    const started = Date.now(), startup = [];
    Object.assign(spec.env, {
      PATH: guard.toolPath, STUDY6_REPO_ROOT: project, STUDY6_WALL_DEADLINE_MS: String(started + wallMs),
      NODE_OPTIONS: '--preserve-symlinks-main --preserve-symlinks --require=' + tools.stdio,
    });
    const session = new Session({ ...spec, cwd: project, dir: receipts, name: 'worker', wrapper: guard,
      onEvent: e => {
        if (e.type === 'system' && e.subtype === 'hook_response' && e.hook_event === 'SessionStart') startup.push(e.exit_code ?? null);
        if (e.type === 'result') setImmediate(() => session.close());
      } }).start();
    session.send(prompt);
    timer = setTimeout(() => session.kill(), wallMs);
    await session.done;
    const elapsedMs = Date.now() - started;
    const done = path.join(project, 'task_list', 'done');
    const taskReceipts = fs.existsSync(done) ? fs.readdirSync(done).filter(f => f.endsWith('.md')).length : 0;
    const ledger = path.join(project, 'task_list', 'results.jsonl');
    const workflowPassed = scenario === 'coding' ? taskReceipts === 0 : revision
      ? taskReceipts === 1 && fs.existsSync(ledger) && fs.readFileSync(ledger, 'utf8').trim().split('\n')
        .map(JSON.parse).some(row => row.item === 'MEASURE' && row.verdict === 'measured' && row.result?.data?.reading === 5)
      : fs.readFileSync(path.join(project, 'task_list', 'SESSION.md'), 'utf8').includes('Checked: node check.cjs -> exit 0');
    const result = session.lastResult, usage = result?.usage;
    return { setup, scenario, revision, elapsedMs, startupHooks: startup, turnCompleted: Boolean(result && !result.is_error),
      checkPassed: verifyOutput(project, scenario, study, profile, guard, tools), workflowPassed, taskReceipts,
      tokens: usage ? Object.fromEntries(usageKeys.map(key => [key, usage[key] ?? 0])) : null,
      totalTokens: usage ? usageKeys.reduce((total, key) => total + (usage[key] || 0), 0) : null,
      costUsd: result?.total_cost_usd ?? null, exit: session.exited?.code ?? null, error: result?.is_error ? result.subtype : null };
  } finally {
    clearTimeout(timer);
    guard.dispose();
  }
}

async function main() {
  const [deployed = 'dev', updated = 'HEAD', output] = process.argv.slice(2);
  if (process.platform !== 'win32' || !output) throw new Error('Usage: node tools/smoke-harness-profiles.cjs <deployed revision> <updated revision> <results.json>');
  const root = fs.mkdtempSync(path.join(scratch, 'harness-smoke-'));
  archive(runner, 'follow-up/study-006', root);
  const e2e = path.join(root, 'follow-up', 'study-006', 'e2e');
  const study = require(path.join(e2e, 'profile.cjs'));
  const isolation = require(path.join(e2e, 'isolation.cjs'));
  const { Session } = require(path.join(e2e, 'session.cjs'));
  const tools = isolation.prepareToolchain(path.join(root, 'tools'));
  write(root, 'canary', 'profile isolation control\n');
  const resolve = ref => String(checked('git', ['rev-parse', '--verify', ref + '^{commit}'], { cwd: repo })).trim();
  const results = { model: study.MODEL, effort: study.EFFORT, wallMs, budgetUsd, receipts: root, runs: [] };
  for (const [setup, revision] of [['stock', null], ['deployed', resolve(deployed)], ['updated', resolve(updated)]]) {
    for (const scenario of ['coding', 'queue']) {
      let result;
      try { result = await trial({ root, setup, scenario, revision, study, isolation, tools, Session }); }
      catch (e) { result = { setup, scenario, revision, error: e.message }; }
      results.runs.push(result);
      write(path.dirname(path.resolve(output)), path.basename(output), JSON.stringify(results, null, 2) + '\n');
      console.log(JSON.stringify(result));
    }
  }
  if (results.runs.some(run => !(run.turnCompleted && run.checkPassed && run.workflowPassed))) process.exitCode = 1;
}

main().catch(error => { console.error(error.message); process.exitCode = 1; });
