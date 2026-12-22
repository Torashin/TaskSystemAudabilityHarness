'use strict';
// Code files written from inside a script count like any other edit (script-writes.js): a note at the
// next step, one reminder at Stop, and a record opened afterwards that still covers them.
// Run: node --test task-system/tests/test_script_writes.js
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { randomUUID } = require('node:crypto');
const { spawnSync } = require('node:child_process');
const { mayWrite, repositories } = require('../script-writes.js');
const HARNESS = path.resolve(__dirname, '..', '..');
const NOTE = /A script changed code files that no open task lists: /;

function folder(t) {
  const root = fs.realpathSync.native(fs.mkdtempSync(path.join(os.tmpdir(), 'script-')));
  t.after(() => fs.rmSync(root, { recursive: true, force: true }));
  return root;
}
const git = (root, ...args) => { const r = spawnSync('git', ['-c', 'user.name=t', '-c', 'user.email=t@t', ...args], { cwd: root, encoding: 'utf8' }); assert.equal(r.status, 0, r.stderr); };
function repo(t) {
  const root = folder(t);
  fs.mkdirSync(path.join(root, 'task_list'));
  fs.writeFileSync(path.join(root, 'a.py'), 'one = 1\n');
  fs.writeFileSync(path.join(root, 'b.py'), 'two = 2\n');
  git(root, 'init', '-q'); git(root, 'add', '-A'); git(root, 'commit', '-qm', 'x');
  return root;
}
function run(root, session, script, args, input = '', extra = {}) {
  const env = { ...process.env, CLAUDE_CODE_SESSION_ID: session, ECC_TASK_FLOW: 'lean', ...extra };
  for (const key of ['CODEX_SESSION_ID', 'CODEX_THREAD_ID']) delete env[key];
  return spawnSync(process.execPath, [path.join(HARNESS, script), ...args], { cwd: root, env, encoding: 'utf8', input });
}
const hook = (root, session, event, input = {}, provider = 'claude') => run(root, session, 'tools/dispatch.cjs', [provider, event], JSON.stringify({ cwd: root, session_id: session, ...input }));
const cli = (root, session, ...args) => { const r = run(root, session, 'task-system/task.js', args); assert.equal(r.status, 0, r.stderr); return r.stdout; };
/** What the hook tells the session before `command`; then the files the command writes are written. */
function shell(root, session, command, writes = {}) {
  const r = hook(root, session, 'PreToolUse', { tool_name: 'Bash', tool_input: { command } });
  assert.equal(r.status, 0, r.stderr);
  for (const [name, text] of Object.entries(writes)) fs.writeFileSync(path.join(root, name), text);
  return JSON.parse(r.stdout).hookSpecificOutput?.additionalContext || '';
}
const HEREDOC = "python - <<'EOF'\nopen('a.py', 'a').write('three = 3')\nEOF";
const EDITS = { 'a.py': 'one = 1\nthree = 3\n', 'c.py': 'four = 4\n' };
const record = root => fs.readFileSync(path.join(root, 'task_list/done', fs.readdirSync(path.join(root, 'task_list/done'))[0]), 'utf8');

test('a script over two code files: a note at the next step, and the late record counts its edits', t => {
  const root = repo(t), session = randomUUID();
  assert.doesNotMatch(shell(root, session, HEREDOC, EDITS), NOTE);
  const note = shell(root, session, 'git diff');
  assert.match(note, /no open task lists: a\.py,c\.py\. Start the record now.*begin "<title>" --files a\.py,c\.py/);
  assert.match(note, /# Rules for code/);
  assert.doesNotMatch(shell(root, session, 'git status'), NOTE, 'said once');
  assert.match(cli(root, session, 'begin', 'Script edits', '--files', 'a.py,c.py'), /Counted in this record: the script's earlier edits to a\.py, c\.py\./);
  cli(root, session, 'finish', '--checked', 'no test exists: example');
  assert.match(record(root), /- a\.py \(\+1 -0, 2 lines\)\n- c\.py \(\+1 -0, 1 lines\)/);
  assert.equal(hook(root, session, 'Stop').status, 0);
});

test('Stop reminds once when the script was the last step, for both assistants', t => {
  for (const provider of ['claude', 'codex']) {
    const root = repo(t), session = randomUUID();
    shell(root, session, HEREDOC, EDITS);
    const first = hook(root, session, 'Stop', {}, provider);
    if (provider === 'claude') { assert.equal(first.status, 2); assert.match(first.stderr, NOTE); }
    else { assert.equal(JSON.parse(first.stdout).decision, 'block'); assert.match(JSON.parse(first.stdout).reason, NOTE); }
    const second = hook(root, session, 'Stop', {}, provider);
    assert.equal(second.status, 0, 'the session may still end');
    assert.doesNotMatch(second.stdout, /block/);
  }
});

test('one code file stays free, and a later script file makes two', t => {
  const root = repo(t), session = randomUUID();
  shell(root, session, HEREDOC, { 'a.py': EDITS['a.py'] });
  assert.equal(hook(root, session, 'Stop').status, 0);
  shell(root, session, 'python fix.py', { 'b.py': 'two = 22\n' });
  assert.match(shell(root, session, 'ls'), /no open task lists: a\.py,b\.py/);
});

test('files a task lists are quiet; another file is offered to that task', t => {
  const root = repo(t), session = randomUUID();
  cli(root, session, 'begin', 'T', '--files', 'a.py,b.py');
  shell(root, session, HEREDOC, { 'a.py': EDITS['a.py'], 'b.py': 'two = 22\n' });
  assert.doesNotMatch(shell(root, session, HEREDOC, { 'c.py': EDITS['c.py'] }), NOTE);
  assert.match(shell(root, session, 'ls'), /no open task lists: c\.py\. Add them: .* files add c\.py/);
  assert.match(cli(root, session, 'files', 'add', 'c.py'), /earlier edits to c\.py/);
});

test('changes that were there before, undone edits and other sessions\' files are not reported', t => {
  const root = repo(t), session = randomUUID();
  fs.writeFileSync(path.join(root, 'a.py'), 'mine = 0\n');
  fs.writeFileSync(path.join(root, 'new.py'), 'mine = 1\n');
  shell(root, session, 'python -m pytest -q');
  assert.doesNotMatch(shell(root, session, 'ls'), NOTE);
  shell(root, session, 'python fix.py', { 'b.py': 'two = 22\n', 'c.py': 'x = 1\n' });
  fs.writeFileSync(path.join(root, 'b.py'), 'two = 2\n');
  fs.rmSync(path.join(root, 'c.py'));
  assert.equal(hook(root, session, 'Stop').status, 0);
  cli(root, randomUUID(), 'begin', 'Theirs', '--files', 'a.py,b.py');
  const other = randomUUID();
  shell(root, other, 'python fix.py', { 'a.py': 'theirs = 1\n', 'b.py': 'theirs = 2\n' });
  assert.doesNotMatch(shell(root, other, 'ls'), NOTE);
});

test('the earlier text survives a commit and a file already changed before the script', t => {
  const root = repo(t), session = randomUUID();
  fs.writeFileSync(path.join(root, 'a.py'), 'one = 1\nmine = 0\n');
  shell(root, session, HEREDOC, { 'a.py': 'one = 1\nmine = 0\nthree = 3\n', 'c.py': 'four = 4\n' });
  shell(root, session, 'git commit');
  git(root, 'add', '-A'); git(root, 'commit', '-qm', 'y');
  cli(root, session, 'begin', 'T', '--files', '*.py');
  cli(root, session, 'finish', '--checked', 'no test exists: example');
  assert.match(record(root), /- a\.py \(\+1 -0, 3 lines\)\n- c\.py \(\+1 -0, 1 lines\)/);
});

test('a script in another repository is seen there, through a variable too', t => {
  const root = repo(t), other = repo(t), session = randomUUID();
  const dir = other.replace(/\\/g, '/');
  assert.deepEqual(repositories('W="' + dir + '"\ncd $W && python fix.py', root), [root, other]);
  hook(root, session, 'PreToolUse', { tool_name: 'Bash', tool_input: { command: 'cd "' + dir + '" && python fix.py' } });
  for (const [name, text] of Object.entries(EDITS)) fs.writeFileSync(path.join(other, name), text);
  assert.ok(shell(root, session, 'ls').includes('(run it in ' + dir + ')'));
});

test('turning the task gate off turns this off', t => {
  const root = repo(t), session = randomUUID(), home = folder(t);
  fs.writeFileSync(path.join(home, 'harness-env.json'), '{"ECC_DISABLED_HOOKS":"task-gate"}');
  const step = command => run(root, session, 'tools/dispatch.cjs', ['claude', 'PreToolUse'], JSON.stringify({ cwd: root, session_id: session, tool_name: 'Bash', tool_input: { command } }), { CLAUDE_CONFIG_DIR: home }).stdout;
  step(HEREDOC);
  for (const [name, text] of Object.entries(EDITS)) fs.writeFileSync(path.join(root, name), text);
  assert.doesNotMatch(step('ls'), NOTE);
});

test('only commands that can write unseen are watched', () => {
  for (const command of [HEREDOC, 'python3 x.py', 'cd a && node -e "1"', '/usr/bin/python x.py', 'bash gen.sh', 'for f in *.py; do sed -i s/a/b/ $f; done',
    'Set-Content $p "x"', 'git apply fix.patch', 'git -C x apply fix.patch']) assert.equal(mayWrite(command), true, command);
  for (const command of ['ls -la', 'git diff', 'node "C:/h/task-system/task.js" finish --checked "a -> b"', 'cat python.md']) assert.equal(mayWrite(command), false, command);
});

test('begin still saves its starting point when its output is cut short', { skip: process.platform === 'win32' && !fs.existsSync('C:/Program Files/Git/bin/bash.exe') }, t => {
  const root = repo(t), session = randomUUID(), bash = process.platform === 'win32' ? 'C:/Program Files/Git/bin/bash.exe' : 'bash';
  const env = { ...process.env, CLAUDE_CODE_SESSION_ID: session };
  const r = spawnSync(bash, ['-c', 'node "' + path.join(HARNESS, 'task-system/task.js').replace(/\\/g, '/') + '" begin T --files a.py | true'], { cwd: root, env, encoding: 'utf8' });
  assert.doesNotMatch(r.stderr, /EPIPE/);
  assert.equal(fs.readdirSync(path.join(root, '.git/harness-task-baselines')).length, 1);
});
