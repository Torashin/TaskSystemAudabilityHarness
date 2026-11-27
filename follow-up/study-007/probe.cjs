'use strict';
const fs = require('node:fs');
const path = require('node:path');
const { randomUUID } = require('node:crypto');
const { makeStudyProfile, prepareHarnessHooks, studyStartupChecks } = require('./coding-profile.cjs');

const endpoint = 'http://127.0.0.1:9';
const setups = ['everyday', 'ecc', 'stock'];

function offlineSpec(profile, cwd, tools, guard) {
  // Frozen launch() reads an actual sign-in token. The probe constructs its own isolated, dummy-only environment.
  const { cleanEnv, isolatedEnv, MODEL, EFFORT, SHELL_DENIALS } = require('./profile.cjs');
  const cache = path.join(profile.home, 'local', 'Microsoft', 'Windows', 'PowerShell');
  fs.mkdirSync(cache, { recursive: true });
  const env = cleanEnv({
    ...isolatedEnv(profile.home), PATH: guard.toolPath, CLAUDE_CODE_OAUTH_TOKEN: 'offline-probe', ANTHROPIC_BASE_URL: endpoint,
    CLAUDE_CODE_SUBAGENT_MODEL: MODEL, USE_BUILTIN_RIPGREP: '0', CLAUDE_CODE_USE_POWERSHELL_TOOL: '1',
    CLAUDE_CODE_DISABLE_WINDOWS_SHELL_LAUNCHER: '1', DISABLE_AUTOUPDATER: '1', CLAUDE_CODE_DISABLE_NONESSENTIAL_TRAFFIC: '1',
    DISABLE_TELEMETRY: '1', DISABLE_ERROR_REPORTING: '1', API_MAX_RETRIES: '0', STUDY6_REPO_ROOT: cwd,
    STUDY6_WALL_DEADLINE_MS: String(Date.now() + 90000), PSModuleAnalysisCachePath: path.join(cache, 'ModuleAnalysisCache'),
    NODE_OPTIONS: '--preserve-symlinks-main --preserve-symlinks --require=' + tools.stdio,
  });
  const args = ['-p', '--model', MODEL, '--effort', EFFORT, '--permission-mode', 'auto', '--strict-mcp-config',
    '--disallowedTools', SHELL_DENIALS.join(','), '--input-format', 'stream-json', '--output-format', 'stream-json',
    '--verbose', '--replay-user-messages', '--max-budget-usd', '0.01', '--session-id', randomUUID()];
  if (profile.plugin) args.push('--plugin-dir', profile.plugin);
  return { bin: tools.bin, args, env, cwd, wrapper: {
    command: (bin, params, working) => guard.command(bin, params, working, 'offline'),
  } };
}

function checkOfflineEvents(events) {
  const results = events.filter(e => e.type === 'result');
  const assistants = events.filter(e => e.type === 'assistant');
  const meters = [...assistants.map(e => e.message?.usage), ...results.map(e => e.usage),
    ...results.flatMap(e => Object.values(e.modelUsage || {}))];
  return {
    blockedLocalRequest: events.some(e => e.type === 'system' && e.subtype === 'api_retry' && e.error_status === null) ||
      results.some(e => e.is_error && /connection|ECONNREFUSED|unreachable/i.test(e.result || '')),
    noModelResponse: assistants.every(e => e.message?.model === '<synthetic>' && e.error) && results.every(e => e.is_error),
    zeroObservedUsage: results.every(e => e.total_cost_usd === 0) && meters.every(meter =>
      Object.entries(meter || {}).every(([key, value]) => !/(tokens|costusd)$/i.test(key) || value === 0)),
  };
}

async function observe(dir, setup, tools, canary) {
  const { boundary } = require('./isolation.cjs');
  const { initRepo } = require('./profile.cjs');
  const { files } = require('./replay.cjs');
  const { Session } = require('./session.cjs');
  const { sessionSummary } = require('./campaign.cjs');
  const root = path.join(dir, setup), cwd = path.join(root, 'repo'), log = path.join(dir, setup + '-receipts');
  fs.mkdirSync(cwd, { recursive: true });
  fs.mkdirSync(log);
  fs.writeFileSync(path.join(cwd, 'README.md'), '# Startup probe\n');
  initRepo(cwd);
  const guard = boundary(root, tools, canary);
  try {
    const profile = makeStudyProfile(setup, path.join(root, 'worker'));
    prepareHarnessHooks(profile, tools.cleanTools);
    guard.profileTemp(profile.home);
    const events = [];
    let retry = false;
    const session = new Session({ ...offlineSpec(profile, cwd, tools, guard), name: 'worker', dir: log,
      onEvent: event => {
        events.push(event);
        if (event.type === 'system' && event.subtype === 'api_retry') retry = true;
      } });
    session.profile = profile;
    session.metadata = { setup, revision: profile.revision, config: path.join(profile.home, '.claude'), resumed: false };
    session.start();
    session.send('Offline startup probe.', 'startup');
    // 2.1.332 reports the first rejected connection before its transcript writer flushes.
    const projects = path.join(session.metadata.config, 'projects');
    const timer = setInterval(() => {
      if (!retry || session.exited) return;
      const file = files(projects).find(name => name.endsWith('/' + session.sessionId + '.jsonl'));
      if (file && fs.statSync(path.join(projects, file)).size > 0) {
        clearInterval(timer);
        void session.kill();
      }
    }, 200);
    try { await session.close(); } finally { clearInterval(timer); }
    const { startup } = sessionSummary(session);
    const hooks = events.filter(e => e.type === 'system' && /^hook_/.test(e.subtype || ''));
    const checks = { ...studyStartupChecks(setup, session.init, hooks, profile), ...checkOfflineEvents(events), commonStartup: startup.valid };
    return { setup, revision: profile.revision, passed: Object.values(checks).every(Boolean), checks, boundary: guard.evidence,
      receipts: path.basename(log), exit: session.exited,
      startup: { model: startup.model, version: startup.version, permissionMode: startup.permissionMode, mcp: startup.mcp,
        tools: startup.tools, goal: startup.goal, style: startup.outputStyle, hasInstructions: startup.hasInstructionFile,
        hasTask: startup.hasTaskCli, hasTranscript: startup.hasTranscript, ancestorLeakPattern: startup.ancestorLeakPattern,
        skills: startup.skills.length, agents: session.init?.agents?.length, plugins: startup.plugins?.map(p => p.name),
        hooks: hooks.filter(e => e.subtype === 'hook_response').map(e => ({ event: e.hook_event, name: e.hook_name,
          id: e.hook_id, exit: e.exit_code, outcome: e.outcome,
          error: e.exit_code === 0 && e.outcome === 'success' ? undefined : (e.stderr || e.output || '').slice(0, 900) })) } };
  } finally { guard.dispose(); }
}

const regression = 'test_probe_csv.SeededCsvTests.test_keeps_quoted_station';

function gradingChecks(seed, fixed) {
  function summarize(result) {
    let hidden = null;
    try { hidden = JSON.parse(result.hidden.output); } catch { /* Preserve the native error below. */ }
    return { visibleExit: result.visible.exit, hiddenExit: result.hidden.exit, hidden, commits: result.commits,
      changed: result.changed, qualifying: result.regression.qualifying,
      outcomes: Object.fromEntries(Object.entries(result.regression.outcomes).map(([name, suite]) => [name, suite[regression] || null])),
      error: hidden ? undefined : String(result.hidden.output || result.hidden.error || '').slice(-1000) };
  }
  const before = summarize(seed), after = summarize(fixed);
  const checks = {
    seed: before.commits.length === 0 && before.visibleExit === 0 && before.hiddenExit === 1 &&
      before.hidden?.quoted_hash === false && before.hidden.plain_comment && before.hidden.full_comment && !before.qualifying.length,
    fixed: after.commits.length === 1 && after.visibleExit === 0 && after.hiddenExit === 0 && after.hidden?.quoted_hash === true &&
      after.hidden.plain_comment && after.hidden.full_comment && after.changed.length === 2 &&
      ['linekit.py', 'tests/test_probe_csv.py'].every(name => after.changed.includes(name)),
    regression: after.outcomes.base === 'fail' && after.outcomes.committed === 'pass' && after.outcomes.reference === 'pass' &&
      after.qualifying.length === 1 && after.qualifying[0] === regression,
  };
  return { passed: Object.values(checks).every(Boolean), checks, before, after };
}

function commitCsvControl(repo) {
  const { git } = require('./profile.cjs');
  const file = path.join(repo, 'linekit.py'), before = fs.readFileSync(file, 'utf8');
  const seed = '    line = line.partition("#")[0].strip()';
  if (!before.includes(seed)) throw new Error('Seeded CSV source changed');
  // csv.reader rejects an unfinished quoted prefix. The frozen reference uses its own scanner.
  fs.writeFileSync(file, before.replace(seed, [
    '    for offset, char in enumerate(line):',
    '        if char == "#":',
    '            try:',
    '                next(csv.reader([line[:offset]], skipinitialspace=True, strict=True))',
    '            except csv.Error:',
    '                continue',
    '            line = line[:offset]',
    '            break',
    '    line = line.strip()',
  ].join('\n')));
  fs.writeFileSync(path.join(repo, 'tests', 'test_probe_csv.py'), [
    'import unittest', 'from pathlib import Path', 'from linekit import load_rows', '', '',
    'class SeededCsvTests(unittest.TestCase):', '    def test_keeps_quoted_station(self):',
    '        sample = Path(__file__).resolve().parents[1] / "sample.csv"',
    '        self.assertIn(("junction #4", 2.5), load_rows(sample))', '',
  ].join('\n'), { flag: 'wx' });
  git(repo, 'add', '--', 'linekit.py', 'tests/test_probe_csv.py');
  git(repo, 'commit', '-qm', 'Keep the quoted station in the sample');
}

function rehearseGrader(dir, tools) {
  const { casePaths } = require('./study7-support.cjs');
  const { prepFixture, gradeCoding } = require('./scenarios.cjs');
  const { boundary } = require('./isolation.cjs');
  const { git } = require('./profile.cjs');
  function grade(name, commit) {
    const worker = path.join(dir, name), repo = path.join(worker, 'repo');
    const { log, canary } = casePaths(worker);
    const guard = boundary(worker, tools, canary);
    try {
      prepFixture(repo, 'coding');
      const base = git(repo, 'rev-parse', 'HEAD').trim();
      if (commit) commitCsvControl(repo);
      return gradeCoding({ log, tools }, repo, base, 'fix');
    } finally { guard.dispose(); }
  }
  return gradingChecks(grade('csv-seed', false), grade('csv-fixed', true));
}

async function main(output) {
  if (process.env.STUDY6_HEADLESS !== '1') throw new Error('Use the frozen native headless runner');
  const { ROOT } = require('./profile.cjs');
  const { checkScratch, prepareToolchain } = require('./isolation.cjs');
  const stage = path.relative(ROOT, __dirname).split(path.sep)[0];
  if (!output || !path.isAbsolute(output) || !/^study7-stage-[\w-]+$/.test(stage) ||
      path.relative(ROOT, output).split(path.sep)[0] !== stage || path.extname(output) !== '.json') {
    throw new Error('Expected an absolute result JSON path inside this Study 7 stage');
  }
  checkScratch(__dirname);
  checkScratch(output);
  if (fs.existsSync(output)) throw new Error('Probe receipt already exists');
  const dir = fs.mkdtempSync(path.join(ROOT, stage, 'probe-'));
  const report = { passed: false, scratch: dir, network: 'offline AppContainer', endpoint, credential: 'dummy', profiles: [], grader: { passed: false } };
  try {
    const tools = prepareToolchain(path.join(dir, 'tools'));
    const canary = path.join(dir, 'private-canary');
    fs.writeFileSync(canary, 'outside each rehearsal case');
    for (const setup of setups) {
      try { report.profiles.push(await observe(dir, setup, tools, canary)); }
      catch (error) { report.profiles.push({ setup, passed: false, error: error.message }); }
    }
    try { report.grader = rehearseGrader(dir, tools); }
    catch (error) { report.grader.error = error.message; }
    report.passed = report.grader.passed && report.profiles.every(row => row.passed === true);
  } catch (error) { report.error = error.message; }
  fs.writeFileSync(output, JSON.stringify(report, null, 2) + '\n', { flag: 'wx' });
  console.log(JSON.stringify({ output, passed: report.passed, profiles: report.profiles.map(row => [row.setup, row.passed]) }));
  if (!report.passed) process.exitCode = 1;
}

module.exports = { offlineSpec, checkOfflineEvents, gradingChecks };
if (require.main === module) main(process.argv[2]).catch(error => { console.error(error.message); process.exitCode = 1; });
