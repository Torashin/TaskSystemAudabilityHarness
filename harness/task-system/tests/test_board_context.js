'use strict';
// What a running worker is told about the queue (board-context.js, scripts/hooks/board-changes.js):
// the state on first attachment, each owner change once, nothing when nothing changed, at most
// 1,024 bytes, and the facts count as given only once the note is written.
// Run: node --test task-system/tests/test_board_context.js
const test = require('node:test'), assert = require('node:assert/strict');
const fs = require('node:fs'), path = require('node:path');
const { spawnSync } = require('node:child_process');
const { HARNESS, CLI, env, as, ok, repo, writeGoal } = require('./queue-fixture.js');
const context = require('../board-context.js');

function hookNote(root, session, event, mode = 'on', source = 'startup') {
  const script = event === 'SessionStart' ? 'lean-session-note.js' : 'board-changes.js';
  const r = spawnSync(process.execPath, [path.join(HARNESS, 'scripts/hooks', script)], {
    input: JSON.stringify({ cwd: root, session_id: session, hook_event_name: event, source }),
    env: { ...env, HARNESS_BOARD_CONTEXT: mode }, encoding: 'utf8', windowsHide: true,
  });
  assert.equal(r.status, 0, r.stderr);
  return r.stdout ? JSON.parse(r.stdout).hookSpecificOutput.additionalContext : '';
}
const boundary = (root, session) => hookNote(root, session, 'PreToolUse');
function running(t) {
  const root = repo(t);
  writeGoal(root);
  ok(as(root, 'W', 'queue', 'add', 'Wider window', '--id', 'E1'));
  ok(as(root, 'W', 'queue', 'add', 'Longer run', '--id', 'E2'));
  ok(as(root, 'W', 'begin', '--from', 'E1', '--files', 'a.py'));
  return root;
}

test('a reader gets the state once, then only what the owner changed, once; others get nothing', t => {
  const root = running(t);
  const first = boundary(root, 'W');
  assert.match(first, /^Queue state\. Hold: none\.\nRunners: W \(you\)\. Running: E1 in task 00 \(you\)\.\nNext allowed action: finish task 00 \(item E1\)\./);
  assert.equal(boundary(root, 'W'), '', 'an unchanged board adds 0 bytes');
  ok(as(root, 'OWNER', 'queue', 'steer', 'Indoor walks first', '--change', 'none yet'));
  ok(as(root, 'OWNER', 'queue', 'add', 'Needs the new data', '--id', 'E3', '--waits-on', 'owner: data allowed', '--proposed'));
  const told = boundary(root, 'W');
  assert.match(told, /^Owner changes since this session last read the board:\nOwner steer: - [^\n]*"Indoor walks first"/);
  assert.match(told, /^Proposed: E3 Needs the new data$/m);
  assert.equal(boundary(root, 'W'), '');
  assert.equal(boundary(root, 'OWNER'), '', 'the owner\'s chat neither runs the queue nor holds an item');
  ok(as(root, 'W', 'queue', 'skip', 'E3', 'not this week'));
  assert.equal(boundary(root, 'W'), '', 'its own change is not echoed back');
  ok(as(root, 'OWNER', 'queue', 'goal', '--target', 'Halve the error by Friday'));
  assert.match(boundary(root, 'W'), /^Goal: Session target: Halve the error by Friday$/m);
});

test('a note that was not written is given again; the next one is not', t => {
  const root = running(t);
  context.changes(path.join(root, 'task_list'), 'W').commit();
  ok(as(root, 'OWNER', 'queue', 'steer', 'Stop after E1', '--change', 'none'));
  const lost = context.changes(path.join(root, 'task_list'), 'W');
  assert.match(lost.text, /Stop after E1/);
  const again = context.changes(path.join(root, 'task_list'), 'W');
  assert.equal(again.text, lost.text);
  again.commit();
  assert.equal(context.changes(path.join(root, 'task_list'), 'W').text, '');
});

test('notes stay within 1,024 bytes and keep hold, runners and the next action first', t => {
  const root = running(t);
  context.changes(path.join(root, 'task_list'), 'W').commit();
  for (let i = 0; i < 6; i++) ok(as(root, 'OWNER', 'queue', 'steer', 'Steer ' + i + ' ' + 'x'.repeat(250), '--change', 'none'));
  for (let i = 0; i < 6; i++) ok(as(root, 'W', 'queue', 'add', 'Held ' + i + ' ' + 'y'.repeat(120), '--id', 'H' + i, '--waits-on', 'owner: ' + 'z'.repeat(80)));
  const delta = context.changes(path.join(root, 'task_list'), 'W').text;
  assert.ok(Buffer.byteLength(delta) <= 1024, Buffer.byteLength(delta) + ' bytes');
  assert.match(delta, /\(more in task_list\/SESSION\.md\)$/);
  const state = context.recovery(path.join(root, 'task_list'), 'W');
  assert.ok(Buffer.byteLength(state) <= 1024, Buffer.byteLength(state) + ' bytes');
  assert.match(state, /^Queue state\. Hold: H0 waits on you[^\n]*\nRunners: W \(you\)[^\n]*\nNext allowed action: finish task 00 \(item E1\)\.\n/);
  assert.match(state, /\nDetail: task_list\/queue\/E1\.md, task_list\/SESSION\.md\.$/);
});

test('an unreadable board says to make no claim, once', t => {
  const root = running(t);
  context.changes(path.join(root, 'task_list'), 'W').commit();
  fs.mkdirSync(path.join(root, 'task_list/queue/broken.md'));
  assert.match(boundary(root, 'W'), /^The queue board could not be read \(.*\)\. Make no new claim \(begin --from\) until task\.js queue status works\.$/);
  assert.equal(boundary(root, 'W'), '');
});

test('a fresh worker checks live status when a hold is released after startup', t => {
  const root = repo(t);
  writeGoal(root);
  ok(as(root, 'owner', 'queue', 'pause', 'Await owner review'));
  ok(as(root, 'owner', 'queue', 'add', 'Wider window', '--id', 'E1'));
  const note = hookNote(root, 'fresh', 'SessionStart');
  assert.match(note, /task\.js queue status --full.*task\.js queue --help/);
  assert.doesNotMatch(note, /Await owner review|Next ready:/);
  assert.match(ok(as(root, 'fresh', 'queue', 'status', '--full')), /Await owner review/);
  ok(as(root, 'owner', 'queue', 'release'));
  assert.match(ok(as(root, 'fresh', 'queue', 'status', '--full')), /^Next: E1 Wider window$/m);
});

test('queue help shows join, takeover, pause and release commands without creating a queue', t => {
  const root = repo(t);
  const help = ok(as(root, 'fresh', 'queue', '--help'));
  assert.match(help, /task\.js queue lane \[--replace <ended lane>\]/);
  assert.match(help, /task\.js queue pause \[reason\]\n\s+task\.js queue release/);
  assert.equal(ok(as(root, 'fresh', 'queue', 'help')), help);
  assert.equal(fs.existsSync(path.join(root, 'task_list', 'queue')), false);
});

test('injection off suppresses automatic queue text and preserves explicit commands and task notes', t => {
  const root = running(t), session = 'W';
  ok(as(root, session, 'begin', 'Write the field guide', '--files', 'guide.md'));
  ok(as(root, 'owner', 'queue', 'pause', 'Await owner review'));
  const withMode = (mode, ...args) => spawnSync(process.execPath, [CLI, ...args], {
    cwd: root, env: { ...env, CLAUDE_CODE_SESSION_ID: session, HARNESS_BOARD_CONTEXT: mode }, encoding: 'utf8', windowsHide: true,
  });
  const offLane = ok(withMode('off', 'queue', 'lane'));
  assert.match(offLane, /This session \(lane W\) runs the queue/);
  assert.doesNotMatch(offLane, /Queue state|Next allowed action/);
  assert.equal(hookNote(root, session, 'SessionStart', 'off', 'startup'), '');
  assert.match(hookNote(root, session, 'SessionStart', 'on', 'startup'), /^Queue board\./);
  for (const source of ['resume', 'compact']) {
    const off = hookNote(root, session, 'SessionStart', 'off', source);
    assert.match(off, /Write the field guide/);
    assert.doesNotMatch(off, /Queue state|Await owner review|Queue:|Next allowed action/);
    const on = hookNote(root, session, 'SessionStart', 'on', source);
    assert.match(on, /Write the field guide/);
    assert.match(on, /Queue state\. Hold: paused: Await owner review/);
  }
  assert.doesNotMatch(hookNote(root, 'visitor', 'SessionStart', 'off'), /Queue board|Await owner review/);
  assert.match(hookNote(root, 'visitor', 'SessionStart'), /task\.js queue status --full/);
  for (const event of ['PreToolUse', 'UserPromptSubmit']) {
    ok(as(root, 'owner', 'queue', 'steer', 'Review at ' + event, '--change', 'none'));
    assert.equal(hookNote(root, session, event, 'off'), '');
    assert.match(hookNote(root, session, event), new RegExp('Review at ' + event));
    assert.equal(hookNote(root, session, event), '');
  }
  const status = args => ok(withMode(args, 'queue', 'status', '--full'));
  assert.equal(status('off'), status('on'));
  assert.match(status('off'), /Await owner review/);
  assert.notEqual(withMode('off', 'begin', '--from', 'E2', '--files', 'b.py').status, 0);
  assert.match(ok(withMode('on', 'queue', 'lane')), /Queue state\. Hold: paused: Await owner review/);
});

test('the harness line comes on a session start and a session\'s first prompt, not on every prompt', () => {
  const session = 'harness-line-' + process.pid + '-' + Date.now();
  const dispatch = event => spawnSync(process.execPath, [path.join(HARNESS, 'tools/dispatch.cjs'), 'claude', event],
    { input: JSON.stringify({ cwd: require('node:os').tmpdir(), session_id: session, prompt: 'hi' }), env, encoding: 'utf8', windowsHide: true }).stdout;
  assert.match(dispatch('UserPromptSubmit'), /Shared harness loaded; instructions SHA256 [0-9a-f]{64}\./);
  assert.equal(dispatch('UserPromptSubmit'), '{}');
  assert.match(dispatch('SessionStart'), /Shared harness loaded/);
});
