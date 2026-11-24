'use strict';
// Lean task flow: `task.js begin` writes the whole start of a task in one call; `task.js finish`
// runs the end-of-task checks once, writes Files / Checked / Left over and moves the task to done/.
// Run: node --test task-system/tests/test_lean_flow.js
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { spawnSync } = require('node:child_process');
const CLI = path.resolve(__dirname, '..', 'task.js');
// finish reads Claude transcripts under the home folder; give every call a scratch home.
const HOME = fs.mkdtempSync(path.join(os.tmpdir(), 'lean-flow-home-'));
test.after(() => fs.rmSync(HOME, { recursive: true, force: true }));
const env = { ...Object.fromEntries(Object.entries(process.env).filter(([k]) => !/^(GIT_|CLAUDE_CODE_SESSION_ID$|CODEX_SESSION_ID$|CODEX_THREAD_ID$)/i.test(k) && k !== 'CLAUDE_PROJECT_DIR')), USERPROFILE: HOME, HOME };
const cli = (root, ...args) => spawnSync(process.execPath, [CLI, ...args], { cwd: root, env, encoding: 'utf8', windowsHide: true });
const git = (root, ...args) => { const r = spawnSync('git', args, { cwd: root, env, encoding: 'utf8' }); assert.equal(r.status, 0, r.stderr); };

function repo(t) {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'lean-flow-'));
  t.after(() => fs.rmSync(root, { recursive: true, force: true }));
  git(root, 'init', '-q'); git(root, 'config', 'user.name', 'T'); git(root, 'config', 'user.email', 't@example.invalid');
  fs.mkdirSync(path.join(root, 'pkg'));
  fs.writeFileSync(path.join(root, 'pkg/core.py'), 'def add(a, b):\n    return a + b\n');
  git(root, 'add', '.'); git(root, 'commit', '-qm', 'base');
  return root;
}
const open = root => fs.readdirSync(path.join(root, 'task_list/open')).filter(f => f.endsWith('.md'));
const read = (root, folder, file) => fs.readFileSync(path.join(root, 'task_list', folder, file), 'utf8');

test('begin writes goal, plan and files in one call and makes the task active', t => {
  const root = repo(t);
  const r = cli(root, 'begin', 'Add subtraction', '--files', 'pkg/core.py,tests/test_core.py', '--goal', 'Subtract two numbers.', '--plan', '1. add sub() 2. test it');
  assert.equal(r.status, 0, r.stderr);
  const [file] = open(root);
  const text = read(root, 'open', file);
  assert.match(text, /status: in_progress/);
  assert.match(text, /files:\n  - pkg\/core\.py\n  - tests\/test_core\.py/);
  assert.match(text, /## Goal\n\nSubtract two numbers\./);
  assert.match(text, /## Plan\n\n1\. add sub\(\) 2\. test it/);
  assert.ok(text.trimEnd().split('\n').length <= 31, 'about 30 lines (31 with the session: line)');
});

test('begin refuses while another task is open, and needs --files', t => {
  const root = repo(t);
  assert.equal(cli(root, 'begin', 'First', '--files', 'pkg/core.py').status, 0);
  const second = cli(root, 'begin', 'Second', '--files', 'pkg/core.py');
  assert.notEqual(second.status, 0);
  assert.match(second.stderr, /task\.js finish/);
  assert.equal(open(root).length, 1);
  assert.notEqual(cli(repo(t), 'begin', 'No files').status, 0);
});

test('finish records the check, the numbers and what is left, then moves the task to done/', t => {
  const root = repo(t);
  cli(root, 'begin', 'Add subtraction', '--files', 'pkg/core.py');
  fs.appendFileSync(path.join(root, 'pkg/core.py'), '\ndef sub(a, b):\n    return a - b\n');
  const r = cli(root, 'finish', '--checked', 'python -m pytest -q -> 3 passed', '--left', 'Division (next session).');
  assert.equal(r.status, 0, r.stderr);
  assert.deepEqual(open(root), []);
  const [file] = fs.readdirSync(path.join(root, 'task_list/done'));
  const text = read(root, 'done', file);
  assert.match(text, /status: done/);
  assert.match(text, /## Files\n\n- pkg\/core\.py \(\+3 -0, 5 lines\)/);
  assert.match(text, /`python -m pytest -q -> 3 passed`/);
  assert.match(text, /new duplicate blocks: 0/);
  assert.match(text, /complexity share \(functions over 10\): 0 \(was 0\)/);
  assert.match(text, /dead code on added lines: /);
  assert.match(text, /prose patterns: /);
  const [, before, after] = text.match(/^- repo structure, last commit → now: code files \d+; lines (\d+) → (\d+); /m);
  assert.equal(after - before, 3, 'the whole repository grew by the 3 added lines');
  assert.match(text, /## Left over\n\nDivision \(next session\)\./);
});

test('the next begin shows what the last finished task left over', t => {
  const root = repo(t);
  cli(root, 'begin', 'Part one', '--files', 'pkg/core.py');
  cli(root, 'finish', '--checked', 'no test exists: example task', '--left', 'Part two: timestamps.');
  const r = cli(root, 'begin', 'Part two', '--files', 'pkg/core.py');
  assert.equal(r.status, 0, r.stderr);
  assert.match(r.stdout, /Left over from task 00: Part two: timestamps\./);
  assert.match(open(root)[0], /^01_/);
});

test('finish refuses a new duplicate block and leaves the task open', t => {
  const root = repo(t);
  cli(root, 'begin', 'Copy', '--files', 'pkg/core.py');
  const body = Array.from({ length: 6 }, (_, i) => '    total = total + values[' + i + ']').join('\n');
  fs.appendFileSync(path.join(root, 'pkg/core.py'), '\ndef one(values):\n    total = 0\n' + body + '\n    return total\n\ndef two(values):\n    total = 1\n' + body + '\n    return total\n');
  const r = cli(root, 'finish', '--checked', 'x -> y');
  assert.notEqual(r.status, 0);
  assert.match(r.stderr, /1 new duplicate block/);
  assert.equal(open(root).length, 1);
  assert.match(fs.readFileSync(path.join(root, 'task_list', '.journal.log'), 'utf8'), /^\d{4}-\d\d-\d\d \d\d:\d\d:\d\d finish-refused 00 1 new duplicate block\(s\), e\.g\. pkg\/core\.py/m, 'journaled for task.js report');
});

test('finish refuses a touched code file over 800 lines', t => {
  const root = repo(t);
  cli(root, 'begin', 'Grow', '--files', 'pkg/core.py');
  fs.appendFileSync(path.join(root, 'pkg/core.py'), Array.from({ length: 801 }, (_, i) => 'v' + i + ' = ' + i).join('\n') + '\n');
  const r = cli(root, 'finish', '--checked', 'x -> y');
  assert.notEqual(r.status, 0);
  assert.match(r.stderr, /pkg\/core\.py is 80\d lines/);
  assert.equal(open(root).length, 1);
});

test('a file already over 800 lines may be touched without growing; finish reports it and passes', t => {
  const root = repo(t);
  fs.writeFileSync(path.join(root, 'pkg/big.py'), Array.from({ length: 850 }, (_, i) => 'v' + i + ' = ' + i).join('\n') + '\n');
  git(root, 'add', '.'); git(root, 'commit', '-qm', 'big');
  cli(root, 'begin', 'Shrink', '--files', 'pkg/big.py');
  fs.writeFileSync(path.join(root, 'pkg/big.py'), Array.from({ length: 840 }, (_, i) => 'w' + i + ' = ' + i).join('\n') + '\n');
  const r = cli(root, 'finish', '--checked', 'x -> y');
  assert.equal(r.status, 0, r.stderr);
  assert.match(read(root, 'done', fs.readdirSync(path.join(root, 'task_list/done'))[0]), /over 800 lines, not grown: pkg\/big\.py \(840, was 850\)/);
});

test('help shows the lean syntax itself, so nobody has to read lean.js', t => {
  const help = cli(repo(t), 'help').stdout;
  assert.match(help, /begin "<title>" --files a,b --goal "<line>" --plan "<steps>"/);
  assert.match(help, /finish --checked "<command> -> <result>" --left "<text>"/);
  assert.doesNotMatch(help, /see lean\.js/);
});

test('files add puts new paths under the open task, once each', t => {
  const root = repo(t);
  cli(root, 'begin', 'Add subtraction', '--files', 'pkg/core.py');
  const r = cli(root, 'files', 'add', 'tests/test_core.py,pkg/util.py', 'tests/test_core.py');
  assert.equal(r.status, 0, r.stderr);
  assert.match(r.stdout, /pkg\/core\.py, tests\/test_core\.py, pkg\/util\.py/);
  const text = read(root, 'open', open(root)[0]);
  assert.match(text, /files:\n  - pkg\/core\.py\n  - tests\/test_core\.py\n  - pkg\/util\.py\ncreated:/);
});

test('files add needs an open task and a path', t => {
  const root = repo(t);
  const none = cli(root, 'files', 'add', 'pkg/core.py');
  assert.notEqual(none.status, 0);
  assert.match(none.stderr, /task\.js begin/);
  cli(root, 'begin', 'T', '--files', 'pkg/core.py');
  assert.notEqual(cli(root, 'files', 'add').status, 0);
  assert.notEqual(cli(root, 'files', 'remove', 'pkg/core.py').status, 0);
});

test('core/AGENTS.md names one way to widen a task, and only commands task.js has', () => {
  const text = fs.readFileSync(path.resolve(__dirname, '..', '..', 'core', 'AGENTS.md'), 'utf8');
  assert.match(text, /task\.js" files add /);
  assert.doesNotMatch(text, /add the file to `files:`/);
  const named = [...text.matchAll(/task\.js"? (\w+)/g)].map(m => m[1]);
  assert.deepEqual([...new Set(named)].sort(), ['adopt', 'begin', 'files', 'finish']);
});

test('help names files add', t => {
  assert.match(cli(repo(t), 'help').stdout, /files add <path>/);
});

test('finish refuses a check that did not run, once, naming the command to use', t => {
  for (const checked of ['tests not run', 'pytest -> not run', 'none -> nothing to run', 'not run -> awaiting YAML tests']) {
    const root = repo(t);
    cli(root, 'begin', 'T', '--files', 'pkg/core.py');
    const first = cli(root, 'finish', '--checked', checked);
    assert.notEqual(first.status, 0, checked);
    assert.match(first.stderr, /finish --checked "<command you ran> -> <result>"/);
    assert.match(first.stderr, /--checked "no test exists: <why>"/);
    assert.equal(open(root).length, 1);
    const second = cli(root, 'finish', '--checked', checked);
    assert.equal(second.status, 0, second.stderr);
    const done = read(root, 'done', fs.readdirSync(path.join(root, 'task_list/done'))[0]);
    assert.ok(done.includes('- `' + checked + '` (no check named; accepted after one refusal)'), done);
  }
});

test('finish accepts a check that ran, or a plain statement that no test exists', t => {
  for (const checked of ['git diff --check -> passed; tests not run', 'python -m pytest -q → 3 failed', 'no test exists: config only']) {
    const root = repo(t);
    cli(root, 'begin', 'T', '--files', 'pkg/core.py');
    const r = cli(root, 'finish', '--checked', checked);
    assert.equal(r.status, 0, checked + ': ' + r.stderr);
    assert.ok(read(root, 'done', fs.readdirSync(path.join(root, 'task_list/done'))[0]).includes('- `' + checked + '`\n'));
  }
});

test('finish records the minutes since begin and the Claude tokens used in that time', t => {
  const root = repo(t);
  cli(root, 'begin', 'Cost', '--files', 'pkg/core.py');
  const project = path.join(HOME, '.claude', 'projects', 'p-' + path.basename(root));
  fs.mkdirSync(project, { recursive: true });
  const usage = { input_tokens: 10, cache_creation_input_tokens: 0, cache_read_input_tokens: 1000, output_tokens: 100 };
  fs.writeFileSync(path.join(project, 's1.jsonl'), JSON.stringify({ cwd: root }) + '\n'
    + JSON.stringify({ type: 'assistant', timestamp: new Date().toISOString(), message: { id: 'm1', role: 'assistant', model: 'claude-opus-5-5', usage } }) + '\n');
  fs.appendFileSync(path.join(root, 'pkg/core.py'), '\ndef sub(a, b):\n    return a - b\n');
  const r = cli(root, 'finish', '--checked', 'python -m pytest -q -> 1 passed');
  assert.equal(r.status, 0, r.stderr);
  const text = read(root, 'done', fs.readdirSync(path.join(root, 'task_list/done'))[0]);
  // 10 input + 1,000 cache reads at a tenth + 100 output at five times = 610 input tokens' worth.
  assert.match(text, /- cost: \d+ min from begin to finish; Claude tokens priced as 610 input tokens \(input ×1: 10; cache write ×1\.25: 0, ×2: 0; cache read ×0\.1: 1,000; output ×5: 100\); 1 session\n/);
});

test('finish says plainly when no Claude tokens were found', t => {
  const root = repo(t);
  cli(root, 'begin', 'No transcript', '--files', 'pkg/core.py');
  const r = cli(root, 'finish', '--checked', 'no test exists: example');
  assert.equal(r.status, 0, r.stderr);
  const text = read(root, 'done', fs.readdirSync(path.join(root, 'task_list/done'))[0]);
  assert.match(text, /- cost: \d+ min from begin to finish; Claude tokens: none found \(Codex sessions are not read\)/);
});

test('finish needs --checked and an open task', t => {
  const root = repo(t);
  assert.match(cli(root, 'finish', '--checked', 'x -> y').stderr, /no open task/);
  cli(root, 'begin', 'T', '--files', 'pkg/core.py');
  assert.match(cli(root, 'finish').stderr, /--checked/);
});

// Queue items (queue.js): `queue add` writes one file per item, `next` names the first ready item (or
// why none is), `begin --from` takes it, and `finish --verdict` closes it with one row in results.jsonl.
const ok = r => { assert.equal(r.status, 0, r.stderr); return r.stdout; };
function queued(t) {
  const root = repo(t);
  ok(cli(root, 'queue', 'add', 'Try a wider window', '--id', 'E1', '--adopt-if', 'error drops by 0.05'));
  ok(cli(root, 'queue', 'add', 'Confirm on the second walk', '--id', 'E2', '--waits-on', 'E1'));
  ok(cli(root, 'queue', 'add', 'Run on customer videos', '--id', 'E3', '--waits-on', 'owner: customer data allowed'));
  return root;
}
const item = (root, id) => fs.readFileSync(path.join(root, 'task_list/queue', id + '.md'), 'utf8');
const rows = root => fs.readFileSync(path.join(root, 'task_list/results.jsonl'), 'utf8').trim().split('\n').map(l => JSON.parse(l));

test('next names the first ready item with the commands that run it, and says why the others wait', t => {
  const root = queued(t);
  const out = ok(cli(root, 'next'));
  assert.match(out, /^Next: E1 Try a wider window\nAdopt if: error drops by 0\.05/);
  assert.match(out, /begin --from E1 --files/);
  assert.match(out, /--verdict <adopted\|not-adopted\|measured\|inconclusive\|failed>/);
  assert.match(out, /Queue: 1 ready, 0 taken, 2 waiting, 0 done\./);
  assert.notEqual(cli(root, 'begin', '--from', 'E2', '--files', 'pkg/core.py').status, 0, 'E2 waits on E1');
  assert.notEqual(cli(root, 'begin', '--from', 'E3', '--files', 'pkg/core.py').status, 0, 'E3 waits on the owner');
  assert.notEqual(cli(root, 'queue', 'add', 'Again', '--id', 'E1').status, 0, 'ids are unique');
});

test('begin --from takes the item; finish needs a verdict, then writes the row from the results file', t => {
  const root = queued(t);
  ok(cli(root, 'begin', '--from', 'E1', '--files', 'pkg/core.py'));
  const record = read(root, 'open', open(root)[0]);
  assert.match(record, /^title: Try a wider window$/m);
  assert.match(record, /^item: E1$/m);
  assert.match(record, /Adopt if: error drops by 0\.05/);
  assert.match(item(root, 'E1'), /^status: taken$/m);
  assert.match(ok(cli(root, 'next')), /still open in this session/);
  fs.appendFileSync(path.join(root, 'pkg/core.py'), '\ndef sub(a, b):\n    return a - b\n');
  fs.writeFileSync(path.join(root, 'result.json'), '{"error": 0.31}');
  const noVerdict = cli(root, 'finish', '--checked', 'python run.py -> error 0.31');
  assert.notEqual(noVerdict.status, 0);
  assert.match(noVerdict.stderr, /--verdict adopted, not-adopted, measured, inconclusive, failed/);
  assert.notEqual(cli(root, 'finish', '--checked', 'python run.py -> error 0.31', '--verdict', 'adopted', '--result', 'missing.json').status, 0);
  const out = ok(cli(root, 'finish', '--checked', 'python run.py -> error 0.31', '--verdict', 'not-adopted', '--result', 'result.json'));
  assert.match(out, /verdict: not-adopted \(adopt if: error drops by 0\.05\); result result\.json sha256 [0-9a-f]{12}/);
  assert.match(out, /Commit these task board files with the work: task_list\/done\/\S+\.md, task_list\/results\.jsonl, task_list\/queue\/E1\.md/);
  const [row] = rows(root);
  assert.equal(row.item, 'E1');
  assert.equal(row.verdict, 'not-adopted');
  assert.deepEqual(row.result.data, { error: 0.31 });
  assert.match(row.commit, /^[0-9a-f]{40}$/);
  assert.match(item(root, 'E1'), /^status: done$/m);
  assert.match(ok(cli(root, 'next')), /^Next: E2 /, 'E2 is ready once E1 is done');
});

test('a queue item keeps the measures finish takes: cost, refusals, changes, checks and structure', t => {
  const root = queued(t);
  ok(cli(root, 'begin', '--from', 'E1', '--files', 'pkg/core.py'));
  fs.appendFileSync(path.join(root, 'pkg/core.py'), '\ndef sub(a, b):\n    return a - b\n');
  assert.notEqual(cli(root, 'finish', '--checked', 'tests not run', '--verdict', 'measured').status, 0, 'refused once: no check named');
  ok(cli(root, 'finish', '--checked', 'tests not run', '--verdict', 'measured'));
  const { metrics } = rows(root)[0];
  assert.equal(metrics.finishRefusals, 1);
  assert.equal(typeof metrics.minutes, 'number');
  assert.equal(metrics.priced, null, 'no Claude transcript in the scratch home');
  assert.deepEqual({ files: metrics.files, added: metrics.added, duplicates: metrics.duplicates }, { files: 1, added: 3, duplicates: 0 });
  assert.deepEqual({ codeFiles: metrics.structure.codeFiles, lines: metrics.structure.lines }, { codeFiles: 0, lines: 3 });
  const page = fs.readFileSync(path.join(root, 'task_list/SESSION.md'), 'utf8');
  assert.match(page, /So far: 1 item, \d+ min, 0 priced tokens\./);
  assert.match(page, /\*\*E1 Try a wider window\*\*: measured \(\d{4}-\d\d-\d\d \d\d:\d\d, task 00, \d+ min, finish refused 1 time\)/);
});

test('a failed run closes without a results file, and an empty queue says to stop', t => {
  const root = queued(t);
  ok(cli(root, 'begin', '--from', 'E1', '--files', 'pkg/core.py'));
  ok(cli(root, 'finish', '--checked', 'python run.py -> ValueError at load', '--verdict', 'failed'));
  ok(cli(root, 'begin', '--from', 'E2', '--files', 'pkg/core.py'));
  ok(cli(root, 'finish', '--checked', 'python run.py -> crashed again', '--verdict', 'failed'));
  assert.deepEqual(rows(root).map(r => [r.item, r.verdict, r.result]), [['E1', 'failed', null], ['E2', 'failed', null]]);
  const out = ok(cli(root, 'next'));
  assert.match(out, /^No item is ready\. Stop here/);
  assert.match(out, /E3: waits on the owner: customer data allowed/);
  assert.match(ok(cli(root, 'queue')), /E1 {2}\| {2}done {2}\| {2}failed/);
});

test('next --brief carries the rules and the results it builds on; the session page follows every change', t => {
  const root = queued(t);
  fs.writeFileSync(path.join(root, 'task_list/queue/RULES.md'), 'End every README with "Reviewed: no".\n');
  const first = ok(cli(root, 'next', '--brief'));
  assert.match(first, /^You are doing one queue item/);
  assert.match(first, /Item E1: Try a wider window\nAdopt if: error drops by 0\.05/);
  assert.match(first, /Standing rules from the owner \(task_list\/queue\/RULES\.md\):\nEnd every README with "Reviewed: no"\./);
  assert.match(first, /Never start a background job/);
  assert.match(first, /--summary "<two or three plain sentences/);
  ok(cli(root, 'begin', '--from', 'E1', '--files', 'pkg/core.py'));
  const page = () => fs.readFileSync(path.join(root, 'task_list/SESSION.md'), 'utf8');
  assert.match(page(), /## Now\n\n- E1 Try a wider window \(task 00\)/);
  assert.match(page(), /## Waiting on you\n\n- E3 Run on customer videos: customer data allowed/);
  fs.writeFileSync(path.join(root, 'result.json'), '{"error": 0.31}');
  const out = ok(cli(root, 'finish', '--checked', 'python run.py -> error 0.31', '--verdict', 'not-adopted', '--result', 'result.json', '--summary', 'Window 9 left the error at 0.31.'));
  assert.match(out, /task_list\/SESSION\.md/, 'the page is one of the board files to commit');
  assert.match(out, /task_list\/queue\/RULES\.md/, 'so is a rule added between items');
  assert.doesNotMatch(out, /\.journal\.log/, 'the journal is a local log');
  assert.equal(rows(root)[0].summary, 'Window 9 left the error at 0.31.');
  assert.match(page(), /## Now\n\n- nothing running/);
  assert.match(page(), /- \*\*E1 Try a wider window\*\*: not-adopted \(\d{4}-\d\d-\d\d \d\d:\d\d, task 00, \d+ min\)\. Window 9 left the error at 0\.31\. Results: result\.json\./);
  assert.match(page(), /## Next\n\n1\. E2 Confirm on the second walk/);
  assert.match(ok(cli(root, 'next', '--brief')), /Results this item builds on:\n- E1 not-adopted: Window 9 left the error at 0\.31\. \(results: result\.json\)/);
  ok(cli(root, 'queue', 'skip', 'E2', 'not needed after E1'));
  assert.match(page(), /## Skipped\n\n- E2 Confirm on the second walk: not needed after E1/);
  assert.match(ok(cli(root, 'next')), /^No item is ready/);
  assert.notEqual(cli(root, 'queue', 'skip', 'E1', 'too late').status, 0, 'a done item cannot be skipped');
});

test('next lists the other ready items, and next <id> names one, so a session can pass over the first', t => {
  const root = queued(t);
  ok(cli(root, 'queue', 'add', 'Time it', '--id', 'E4'));
  assert.match(ok(cli(root, 'next')), /Queue: 2 ready, .* Also ready: E4 \(task\.js next <id> shows one\)\./);
  assert.match(ok(cli(root, 'next', 'E4')), /^Next: E4 Time it/);
  assert.match(ok(cli(root, 'next', 'E4', '--brief')), /Item E4: Time it/);
  assert.match(cli(root, 'next', 'E2').stderr, /item E2 is not ready: waits on E1\./);
});

test('a verdict on a task begun without --from is refused on a queue board; --item ties it to its item', t => {
  const root = queued(t);
  ok(cli(root, 'begin', 'E2: confirm on the second walk', '--files', 'pkg/core.py'));
  const refused = cli(root, 'finish', '--checked', 'python run.py -> error 0.2', '--verdict', 'adopted');
  assert.notEqual(refused.status, 0);
  assert.match(refused.stderr, /no queue item, so --verdict would close none \(its title names E2\)\. Add --item <id>/);
  ok(cli(root, 'finish', '--checked', 'python run.py -> error 0.2', '--verdict', 'adopted', '--item', 'E2'));
  assert.match(item(root, 'E2'), /^status: done$/m);
  assert.match(read(root, 'done', fs.readdirSync(path.join(root, 'task_list/done'))[0]), /^item: E2$/m);
  assert.equal(rows(root)[0].item, 'E2');
});
