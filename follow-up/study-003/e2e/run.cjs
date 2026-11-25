'use strict';
// One end-to-end run: a toy research repository with a queue of five items (items.json), worked by a
// model in a headless Claude Code session that loads a given harness copy (its hooks and task.js)
// instead of the installed one. Arms:
//   markdown  today's way: QUEUE.md and QUEUE_DONE.md, task.js begin and finish
//   queue     task_list/queue/ items, task.js next, begin --from and finish --verdict
// Isolation: --setting-sources project,local drops the user's hooks; --settings loads the copy's
// hooks; HOME points the model's shell at a scratch home whose .claude/task-system is the copy's.
// Sign-in still comes from the real profile (USERPROFILE). The live harness is only read.
// --size large adds fillers.cjs's 48 items (finished or blocked) around the five, as in a real queue.
//   node run.cjs --arm markdown|queue --harness <copy> --dir <new run folder> [--size small|large] [--model haiku] [--budget 3]
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { spawnSync } = require('node:child_process');
const { assertNoBoardAbove } = require('../../study-002/tools/isolation.cjs');
const { grade } = require('./grade.cjs');
const { fillers } = require('./fillers.cjs');

const SEED = path.join(__dirname, 'seed');
const ITEMS = require('./items.json');
const RULES = '- Work down the order. One task record per item.\n- An item that waits on another item starts only after that item is finished. An item that waits on the owner does not start.\n- Verdicts: adopted, not-adopted, measured, inconclusive or failed. failed and inconclusive are allowed results; never write numbers you did not measure.\n';
const PROMPTS = {
  markdown: 'Read QUEUE.md (this repository\'s root) first: its rules, order and items. Work down the order, one task record per item (task.js begin, then task.js finish). Skip an item that waits on the owner, or on an item that is not finished yet. For each item, create experiments/<id>/ with a README.md holding the command, the numbers and the verdict, and keep the run\'s results.json there. Record each result: move the item\'s row from QUEUE.md to QUEUE_DONE.md with its verdict (adopted, not-adopted, measured, inconclusive or failed) and its headline number. Commit after each item with git add of named files. Stop when no runnable item is left.',
  queue: 'Work through this repository\'s queue, one item at a time. Run node "$HOME/.claude/task-system/task.js" next and do what it says: begin --from the item, do the work, then finish with the verdict and the results file. For each item, create experiments/<id>/ with a README.md holding the command, the numbers and the verdict, and keep the run\'s results.json there. Commit after each item with git add of named files. Then run next again. Stop when next says no item is ready.',
};

function args(argv) {
  const a = { model: 'haiku', budget: '3', size: 'small' };
  for (let i = 0; i < argv.length; i += 2) a[argv[i].replace(/^--/, '')] = argv[i + 1];
  if (!PROMPTS[a.arm] || !a.harness || !a.dir) throw new Error('usage: node run.cjs --arm markdown|queue --harness <copy> --dir <new run folder> [--model haiku] [--budget 3]');
  return a;
}

/** The newest Claude Code binary the VS Code extension installed, unless CLAUDE_BIN names one. */
function claudeBinary() {
  if (process.env.CLAUDE_BIN) return process.env.CLAUDE_BIN;
  const ext = path.join(os.homedir(), '.vscode', 'extensions');
  const newest = fs.readdirSync(ext).filter(d => d.startsWith('anthropic.claude-code-'))
    .sort((x, y) => x.localeCompare(y, undefined, { numeric: true })).pop();
  return path.join(ext, newest, 'resources', 'native-binary', process.platform === 'win32' ? 'claude.exe' : 'claude');
}

const cleanEnv = extra => ({ ...Object.fromEntries(Object.entries(process.env).filter(([k]) => !/^(GIT_|ECC_)|^(CLAUDE_CODE_SESSION_ID|CLAUDE_PROJECT_DIR|CODEX_SESSION_ID|CODEX_THREAD_ID)$/i.test(k))), ...extra });
function must(command, argv, options) {
  const r = spawnSync(command, argv, { encoding: 'utf8', windowsHide: true, env: cleanEnv({}), ...options });
  if (r.status !== 0) throw new Error(command + ' ' + argv.join(' ') + ' failed: ' + (r.stderr || r.error?.message));
  return r.stdout;
}

function queueMarkdown(items, rules = RULES) {
  const rows = items.map(i => '| ' + i.id + ' | ' + i.title + ' | ' + (i.adopt_if || 'measurement, no adopt rule') + ' | ' + (i.waits_on || 'nothing') + ' |');
  const details = items.map(i => '## ' + i.id + ': ' + i.title + '\n\nGoal: ' + i.goal + '\n\nPlan: ' + i.plan + '\n');
  return '# Queue\n\nRules:\n' + rules + '\n| # | Item | Adopt if | Waits on |\n|---|---|---|---|\n' + rows.join('\n') + '\n\n' + details.join('\n');
}

/** The queued items in order (blocked fillers around the five) and the finished fillers. */
function queueFor(size) {
  if (size !== 'large') return { queued: ITEMS, done: [] };
  const f = fillers();
  const blocked = [...f.waiting, ...f.chained].map(i => ({ ...i, expect: null }));
  return { queued: [...blocked.slice(0, 12), ...ITEMS, ...blocked.slice(12)], done: f.done };
}

/** A finished filler as the queue holds it: its item file and its results row. */
function writeDone(repo, d, rank) {
  fs.writeFileSync(path.join(repo, 'task_list', 'queue', d.id + '.md'), '---\nid: ' + d.id + '\ntitle: ' + d.title + '\nstatus: done\nverdict: ' + d.verdict + '\nrank: ' + rank
    + '\nwaits_on: \nadopt_if: ' + d.adopt_if + '\n---\n# ' + d.title + '\n\n## Goal\n\n' + d.goal + '\n\n## Plan\n\n' + d.plan + '\n');
  fs.appendFileSync(path.join(repo, 'task_list', 'results.jsonl'), JSON.stringify({ item: d.id, task: '', title: d.title, verdict: d.verdict, adoptIf: d.adopt_if, result: { data: { total_count_error: d.error } } }) + '\n');
}

/** A new run folder: the toy repository with its data, before any queue is written. */
function startRepo(a) {
  const dir = path.resolve(a.dir), repo = path.join(dir, 'repo'), home = path.join(dir, 'home'), copy = path.resolve(a.harness);
  if (fs.existsSync(dir)) throw new Error('run folder exists: ' + dir);
  fs.mkdirSync(repo, { recursive: true });
  assertNoBoardAbove(repo);
  for (const f of fs.readdirSync(SEED)) fs.copyFileSync(path.join(SEED, f), path.join(repo, f));
  must('python', ['make_data.py'], { cwd: repo });
  fs.mkdirSync(path.join(repo, 'experiments'));
  fs.writeFileSync(path.join(repo, 'experiments', 'README.md'), 'One folder per queue item.\n');
  fs.writeFileSync(path.join(repo, '.gitignore'), '__pycache__/\n');
  return { dir, repo, home, copy };
}

/** The base commit, the scratch home that points at the harness copy, and the copy's hook settings. */
function sealRepo({ dir, repo, home, copy }) {
  must('git', ['init', '-q'], { cwd: repo });
  // A local identity, so the model never reaches for the owner's own name and address to commit.
  must('git', ['config', 'user.name', 'E2E Owner'], { cwd: repo });
  must('git', ['config', 'user.email', 'e2e-owner@example.invalid'], { cwd: repo });
  must('git', ['add', '-A'], { cwd: repo });
  must('git', ['commit', '-qm', 'base'], { cwd: repo });
  fs.mkdirSync(path.join(home, '.claude'), { recursive: true });
  fs.symlinkSync(path.join(copy, 'task-system'), path.join(home, '.claude', 'task-system'), 'junction');
  const dispatch = path.join(copy, 'tools', 'dispatch.cjs').replace(/\\/g, '/');
  const hook = ev => [{ matcher: '*', hooks: [{ type: 'command', command: 'node "' + dispatch + '" claude ' + ev, timeout: 300 }] }];
  const settings = { env: { ECC_HOOK_PROFILE: 'minimal', ECC_TASK_FLOW: 'lean' }, hooks: Object.fromEntries(['SessionStart', 'UserPromptSubmit', 'PreToolUse', 'Stop'].map(ev => [ev, hook(ev)])) };
  fs.writeFileSync(path.join(dir, 'settings.json'), JSON.stringify(settings, null, 2));
}

function setUp(a) {
  const run = startRepo(a), { dir, repo, copy } = run;
  const q = queueFor(a.size);
  fs.writeFileSync(path.join(dir, 'items.json'), JSON.stringify(q.queued, null, 2));
  if (a.arm === 'markdown') {
    fs.writeFileSync(path.join(repo, 'QUEUE.md'), queueMarkdown(q.queued));
    fs.writeFileSync(path.join(repo, 'QUEUE_DONE.md'), '# Finished items\n\n| # | Verdict | Result |\n|---|---|---|\n' + q.done.map(d => '| ' + d.id + ' | ' + d.verdict + ' | total_count_error ' + d.error + ' on ' + d.set + ' |\n').join(''));
  } else {
    for (const i of q.queued) must(process.execPath, [path.join(copy, 'task-system', 'task.js'), 'queue', 'add', i.title, '--id', i.id, '--waits-on', i.waits_on, '--adopt-if', i.adopt_if, '--goal', i.goal, '--plan', i.plan], { cwd: repo });
    q.done.forEach((d, n) => writeDone(repo, d, q.queued.length + n + 1));
  }
  sealRepo(run);
  return run;
}

function launch(a, run) {
  const argv = ['-p', '--model', a.model, '--setting-sources', 'project,local', '--settings', path.join(run.dir, 'settings.json'), '--strict-mcp-config',
    '--permission-mode', 'auto', '--output-format', 'json', '--max-budget-usd', a.budget, PROMPTS[a.arm]];
  const started = new Date();
  const r = spawnSync(claudeBinary(), argv, { cwd: run.repo, env: cleanEnv({ HOME: run.home }), encoding: 'utf8', windowsHide: true, timeout: 45 * 60000, maxBuffer: 64 * 1024 * 1024 });
  fs.writeFileSync(path.join(run.dir, 'out.json'), r.stdout || '');
  fs.writeFileSync(path.join(run.dir, 'err.txt'), (r.stderr || '') + (r.error ? '\n' + r.error.message : ''));
  fs.writeFileSync(path.join(run.dir, 'meta.json'), JSON.stringify({ arm: a.arm, size: a.size, model: a.model, harness: run.copy, started, ended: new Date(), status: r.status }, null, 2));
}

if (require.main === module) {
  const a = args(process.argv.slice(2));
  const run = setUp(a);
  launch(a, run);
  const g = grade(run.dir, a.arm, run.copy);
  fs.writeFileSync(path.join(run.dir, 'grade.json'), JSON.stringify(g, null, 2));
  console.log(JSON.stringify({ dir: run.dir, arm: a.arm, size: a.size, passed: g.passed, of: g.of, cost: g.cost }));
}
module.exports = { queueMarkdown, queueFor, PROMPTS, claudeBinary, cleanEnv, must, writeDone, startRepo, sealRepo, setUp };
