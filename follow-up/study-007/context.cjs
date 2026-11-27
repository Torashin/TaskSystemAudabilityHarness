'use strict';
// Study 7, item context: the board text each hook event adds, offline, for deployed 3677d38 and this
// checkout's harness, on a copy of this repository's own queue board (its goal, steers, items and
// results). Events: session start for the runner and for another chat, compaction, resume, unchanged
// tool boundaries, an owner steer from another chat, a delivery that was not written, a fresh worker's
// takeover, and the per-prompt harness line. Model behaviour is not observed here; the live runs do that.
//   node follow-up/study-007/context.cjs    (after profiles.cjs, which exports 3677d38)
// Writes follow-up/study-007/results/context.json.
const fs = require('node:fs'), os = require('node:os'), path = require('node:path'), crypto = require('node:crypto');
const { spawnSync } = require('node:child_process');
const REPO = path.resolve(__dirname, '..', '..');
const SETUPS = { deployed: 'C:\\tmp\\h7\\profiles\\deployed\\harness', candidate: path.join(REPO, 'harness') };
const RUNNER = 'study7-runner', OWNER = 'study7-owner-chat', HEIR = 'study7-fresh-worker';
const bytes = s => Buffer.byteLength(s || '', 'utf8');

function board(name) {
  const repo = fs.mkdtempSync(path.join(os.tmpdir(), 'study7-context-' + name + '-')), from = path.join(REPO, 'task_list'), to = path.join(repo, 'task_list');
  for (const rel of ['queue', 'results.jsonl', 'SESSION.md']) fs.cpSync(path.join(from, rel), path.join(to, rel), { recursive: true });
  fs.writeFileSync(path.join(to, 'queue', 'LANE'), RUNNER + '\n');
  for (const args of [['init', '-q'], ['add', '-A'], ['-c', 'user.name=Replay', '-c', 'user.email=replay@example.invalid', 'commit', '-qm', 'base']]) spawnSync('git', args, { cwd: repo, windowsHide: true });
  return repo;
}
function run(harness, repo, session, script, args, input) {
  const home = path.join(repo, '.home');
  fs.mkdirSync(home, { recursive: true });
  const r = spawnSync(process.execPath, [path.join(harness, script), ...args], { cwd: repo, input, encoding: 'utf8', windowsHide: true,
    env: { ...process.env, CLAUDE_CODE_SESSION_ID: session, HOME: home, USERPROFILE: home, HARNESS_LANE: '', ECC_TASK_FLOW: 'lean' } });
  return r.stdout || '';
}
const context = out => { try { return JSON.parse(out).hookSpecificOutput?.additionalContext || ''; } catch { return ''; } };
const hook = (h, repo, session, name, event, extra = {}) => fs.existsSync(path.join(h, 'scripts/hooks', name))
  ? context(run(h, repo, session, 'scripts/hooks/' + name, [], JSON.stringify({ cwd: repo, session_id: session, hook_event_name: event, ...extra }))) : null;
const version = repo => crypto.createHash('sha256').update(['queue/GOAL.md', 'queue/LANE', 'results.jsonl'].map(f => fs.readFileSync(path.join(repo, 'task_list', f), 'utf8')).join('\0')).digest('hex').slice(0, 12);

function scenario(setup, h) {
  const repo = board(setup), rows = [];
  const note = (event, text, effect) => rows.push({ event, version: version(repo), bytes: text === null ? null : bytes(text), effect: text === null ? 'no such hook' : effect(text), text });
  note('session start, runner', hook(h, repo, RUNNER, 'lean-session-note.js', 'SessionStart', { source: 'startup' }), t => /Next allowed action|Queue:/.test(t) ? 'queue state' : 'none');
  note('session start, other chat', hook(h, repo, OWNER, 'lean-session-note.js', 'SessionStart', { source: 'startup' }), t => t ? 'queue text' : 'none');
  note('tool boundary 1, unchanged', hook(h, repo, RUNNER, 'board-changes.js', 'PreToolUse'), t => t ? 'text' : 'none');
  note('tool boundary 2, unchanged', hook(h, repo, RUNNER, 'board-changes.js', 'PreToolUse'), t => t ? 'text' : 'none');
  run(h, repo, OWNER, 'task-system/task.js', ['queue', 'steer', 'Hold the endurance runs until Monday', '--change', 'endurance waits']);
  note('tool boundary after an owner steer from another chat', hook(h, repo, RUNNER, 'board-changes.js', 'PreToolUse'), t => /Hold the endurance runs until Monday/.test(t) ? 'names the steer' : 'steer missing');
  note('tool boundary again', hook(h, repo, RUNNER, 'board-changes.js', 'PreToolUse'), t => t ? 'repeated' : 'none');
  run(h, repo, OWNER, 'task-system/task.js', ['queue', 'steer', 'Run coding first', '--change', 'coding first']);
  if (setup === 'candidate') {
    const lost = require(path.join(h, 'task-system', 'board-context.js')).changes(path.join(repo, 'task_list'), RUNNER);
    note('delivery not written (commit skipped)', lost.text, t => /Run coding first/.test(t) ? 'built, not recorded as given' : 'missing');
  }
  note('tool boundary after the lost delivery', hook(h, repo, RUNNER, 'board-changes.js', 'PreToolUse'), t => /Run coding first/.test(t) ? 'names the steer' : t ? 'other text' : 'none');
  note('compaction, runner', hook(h, repo, RUNNER, 'lean-session-note.js', 'SessionStart', { source: 'compact' }), t => /Run coding first/.test(t) ? 'state with the latest steer' : t ? 'state' : 'none');
  note('resume, runner', hook(h, repo, RUNNER, 'lean-session-note.js', 'SessionStart', { source: 'resume' }), t => t ? 'state' : 'none');
  const takeover = run(h, repo, HEIR, 'task-system/task.js', ['queue', 'lane', ...(setup === 'candidate' ? ['--replace', RUNNER] : [])]);
  note('fresh worker takes over (queue lane output)', takeover, t => /Next allowed action/.test(t) ? 'state in the command output' : 'lane only');
  note('fresh worker, first tool boundary', hook(h, repo, HEIR, 'board-changes.js', 'PreToolUse'), t => t ? 'text' : 'none');
  const prompt = () => context(run(h, repo, RUNNER, 'tools/dispatch.cjs', ['claude', 'UserPromptSubmit'], JSON.stringify({ cwd: os.tmpdir(), session_id: RUNNER + '-' + setup + '-' + process.pid, prompt: 'next' })));
  note('prompt 1, harness line', prompt(), t => /Shared harness loaded/.test(t) ? 'harness line' : 'none');
  note('prompt 2, harness line', prompt(), t => /Shared harness loaded/.test(t) ? 'harness line' : 'none');
  fs.rmSync(repo, { recursive: true, force: true });
  return rows.map(({ text, ...row }) => ({ ...row, ...(setup === 'candidate' || row.bytes < 1200 ? { text } : { start: text.slice(0, 300) }) }));
}

const results = Object.fromEntries(Object.entries(SETUPS).map(([s, h]) => [s, scenario(s, h)]));
const out = path.join(__dirname, 'results', 'context.json');
fs.writeFileSync(out, JSON.stringify({ board: 'copy of task_list/ at ' + spawnSync('git', ['rev-parse', '--short', 'HEAD'], { cwd: REPO, encoding: 'utf8' }).stdout.trim(), limit: 1024, results }, null, 2) + '\n');
for (const [s, rows] of Object.entries(results)) for (const r of rows) console.log(s.padEnd(9), String(r.bytes).padStart(5), r.effect.padEnd(30), r.event);
