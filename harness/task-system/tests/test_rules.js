'use strict';
// Rules given on demand (core/rules/): what a session is given, when, and that finish prints only
// what needs attention while the record keeps every figure.
// Run: node --test task-system/tests/test_rules.js
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { randomUUID } = require('node:crypto');
const { spawnSync } = require('node:child_process');
const HARNESS = path.resolve(__dirname, '..', '..');
const CODE = /# Rules for code/, DOCS = /# Rules for documents/, RECORDS = /# Rules for the open record/;

function repo(t) {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'rules-'));
  t.after(() => fs.rmSync(root, { recursive: true, force: true }));
  fs.mkdirSync(path.join(root, 'task_list'));
  fs.writeFileSync(path.join(root, 'a.py'), 'def add(a, b):\n    return a + b\n');
  for (const args of [['init', '-q'], ['add', '-A'], ['-c', 'user.name=t', '-c', 'user.email=t@t', 'commit', '-qm', 'x']]) spawnSync('git', args, { cwd: root });
  return root;
}
function run(root, session, script, args, input) {
  const env = { ...process.env, CLAUDE_CODE_SESSION_ID: session, ECC_TASK_FLOW: 'lean' };
  for (const key of ['CODEX_SESSION_ID', 'CODEX_THREAD_ID']) delete env[key];
  return spawnSync(process.execPath, [path.join(HARNESS, script), ...args], { cwd: root, env, encoding: 'utf8', input: input || '' });
}
const cli = (root, session, ...args) => { const r = run(root, session, 'task-system/task.js', args); assert.equal(r.status, 0, r.stderr); return r.stdout; };
function hook(root, session, event, input) {
  const r = run(root, session, 'tools/dispatch.cjs', ['claude', event], JSON.stringify({ cwd: root, session_id: session, ...input }));
  assert.equal(r.status, 0, r.stderr);
  return JSON.parse(r.stdout).hookSpecificOutput?.additionalContext || '';
}
const edit = (root, session, file, extra) => hook(root, session, 'PreToolUse', { tool_name: 'Write', tool_input: { file_path: path.join(root, file), content: 'x = 1\n' }, ...extra });

test('begin gives the rules for the kind of file listed, once per session', t => {
  for (const [files, code, docs] of [['a.py', true, false], ['a.py,README.md', true, false], ['report.docx', false, true],
    ['notes.md', false, true], ['a.py,data.xlsx', true, true], ['src/**', true, true], ['src/**/*.py', true, false]]) {
    const out = cli(repo(t), randomUUID(), 'begin', 'T', '--files', files);
    assert.match(out, RECORDS);
    assert.deepEqual([CODE.test(out), DOCS.test(out)], [code, docs], files);
  }
  const root = repo(t), session = randomUUID();
  cli(root, session, 'begin', 'One', '--files', 'a.py');
  assert.match(cli(root, session, 'files', 'add', 'report.docx'), DOCS);
  cli(root, session, 'finish', '--checked', 'no test exists: example');
  const second = cli(root, session, 'begin', 'Two', '--files', 'a.py');
  assert.doesNotMatch(second, CODE);
  assert.match(second, /printed earlier in this session.*task\.js rules records, code/);
});

test('a code edit without a record brings the code rules once, for each agent', t => {
  const root = repo(t), session = randomUUID();
  assert.doesNotMatch(edit(root, session, 'notes.md'), CODE);
  assert.match(edit(root, session, 'a.py'), CODE);
  assert.doesNotMatch(edit(root, session, 'a.py'), CODE);
  assert.match(edit(root, session, 'a.py', { agent_id: 'helper' }), CODE);
  const scratch = fs.mkdtempSync(path.join(os.tmpdir(), 'scratch-'));
  t.after(() => fs.rmSync(scratch, { recursive: true, force: true }));
  assert.doesNotMatch(edit(scratch, randomUUID(), 'try.py'), CODE);
});

test('begin leaves nothing for the first code edit to repeat', t => {
  const root = repo(t), session = randomUUID();
  cli(root, session, 'begin', 'T', '--files', 'a.py');
  assert.doesNotMatch(edit(root, session, 'a.py'), CODE);
});

test('compaction brings back the rules of the open task; without one the next step gives them', t => {
  const root = repo(t), session = randomUUID();
  cli(root, session, 'begin', 'T', '--files', 'a.py');
  assert.doesNotMatch(hook(root, session, 'SessionStart', { source: 'resume' }), CODE);
  const note = hook(root, session, 'SessionStart', { source: 'compact' });
  assert.match(note, RECORDS);
  assert.match(note, CODE);
  assert.doesNotMatch(note, DOCS);
  assert.match(hook(root, session, 'SessionStart', { source: 'compact' }), CODE, 'a second compaction too');
  cli(root, session, 'finish', '--checked', 'no test exists: example');
  assert.doesNotMatch(hook(root, session, 'SessionStart', { source: 'compact' }), CODE);
  assert.match(edit(root, session, 'a.py'), CODE);
});

test('adopt gives the rules to the session that takes the task over', t => {
  const root = repo(t);
  cli(root, randomUUID(), 'begin', 'T', '--files', 'a.py');
  assert.match(cli(root, randomUUID(), 'adopt', '0'), CODE);
});

test('rules prints a named part and refuses an unknown one', t => {
  const root = repo(t);
  const out = cli(root, randomUUID(), 'rules', 'documents,records');
  assert.match(out, DOCS);
  assert.match(out, RECORDS);
  assert.match(run(root, randomUUID(), 'task-system/task.js', ['rules', 'nonsense']).stderr, /usage: task\.js rules <records\|code\|documents>/);
});

test('finish prints what needs attention and keeps every figure in the record', t => {
  const root = repo(t), session = randomUUID();
  const record = () => fs.readdirSync(path.join(root, 'task_list/done')).sort().map(f => fs.readFileSync(path.join(root, 'task_list/done', f), 'utf8')).at(-1);
  cli(root, session, 'begin', 'Untested', '--files', 'a.py');
  fs.appendFileSync(path.join(root, 'a.py'), '\ndef sub(a, b):\n    return a - b\n');
  const first = cli(root, session, 'finish', '--checked', 'python a.py -> exit 0');
  assert.match(first, /^- tests the diff adds: none$/m);
  assert.doesNotMatch(first, /repo structure|cost:|duplicate blocks|prose patterns|complexity share|dead code/);
  assert.match(record(), /repo structure/);
  cli(root, session, 'begin', 'Tested', '--files', 'a.py,test_a.py');
  const branches = Array.from({ length: 12 }, (_, i) => '    if n == ' + i + ':\n        return ' + i * 3 + '\n').join('');
  fs.writeFileSync(path.join(root, 'test_a.py'), 'def test_ok():\n    assert True\n');
  assert.deepEqual(cli(root, session, 'finish', '--checked', 'pytest -q -> 1 passed').split('\n').slice(1), ['- checks: nothing to report', 'Every figure is in the record. End your reply with the four lines Changed, Checked, Left over and Record.', '']);
  for (const line of [/cost: /, /tests the diff adds: test_a\.py::test_ok/, /new duplicate blocks: 0/, /complexity share/, /dead code/, /prose patterns/, /repo structure/]) assert.match(record(), line);
  cli(root, session, 'begin', 'Memo', '--files', 'memo.md');
  fs.writeFileSync(path.join(root, 'memo.md'), 'The north station averaged 6.0.\n');
  assert.match(cli(root, session, 'finish', '--checked', 'compared with data.csv -> 6.0 matches'), /two or three lines/);
  cli(root, session, 'begin', 'Branches', '--files', 'a.py');
  fs.appendFileSync(path.join(root, 'a.py'), '\ndef pick(n):\n' + branches);
  assert.match(cli(root, session, 'finish', '--checked', 'pytest -q -> 1 passed'), /^- complexity share .* \(was 0\)/m);
});
