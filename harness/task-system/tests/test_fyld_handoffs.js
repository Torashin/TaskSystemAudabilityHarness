'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const path = require('node:path');
const fs = require('node:fs');
const { randomUUID } = require('node:crypto');
const { spawnSync } = require('node:child_process');
const { HARNESS, CLI, env, as, ok, git, repo, measured, writeGoal } = require('./queue-fixture.js');
const { items } = require('../queue.js');

function board(t) {
  const root = repo(t);
  writeGoal(root);
  return root;
}

test('a verified handoff commits ignored proof and ledger, leaving unrelated ignored and staged files alone', t => {
  const root = board(t);
  fs.writeFileSync(path.join(root, '.gitignore'), '*.json\n*.jsonl\n');
  fs.writeFileSync(path.join(root, 'unrelated.json'), '{}');
  ok(git(root, 'add', '--', '.gitignore'));
  ok(as(root, 'owner', 'queue', 'add', 'Repair', '--id', 'repair'));
  ok(as(root, 'worker', 'begin', '--from', 'repair', '--files', 'a.py'));
  fs.appendFileSync(path.join(root, 'a.py'), 'x += 1\n');
  ok(as(root, 'worker', 'finish', '--item', 'repair', '--commit', 'Repair', '--verdict', 'adopted', '--run', 'node', '-v'));
  const row = JSON.parse(ok(git(root, 'show', 'HEAD:task_list/results.jsonl')));
  assert.ok(JSON.parse(ok(git(root, 'show', 'HEAD:' + row.result.path))).inputs);
  assert.equal(ok(git(root, 'diff', '--cached', '--name-only')).trim(), '.gitignore');
  assert.notEqual(git(root, 'cat-file', '-e', 'HEAD:unrelated.json').status, 0);
});

test('plain finish after a rejected handoff closes the saved row once and holds result dependants until publication', t => {
  const root = board(t);
  fs.writeFileSync(path.join(root, '.gitignore'), '*.json\n');
  for (const [id, ...wait] of [['base'], ['later', '--waits-on', 'base:result']]) {
    ok(as(root, 'planner', 'queue', 'add', id, '--id', id, ...wait));
  }
  ok(as(root, 'W', 'begin', '--from', 'base', '--files', 'base.json'));
  const hooks = path.join(root, '.hooks');
  fs.mkdirSync(hooks);
  fs.writeFileSync(path.join(hooks, 'pre-commit'), '#!/bin/sh\necho warning: first >&2\necho publication-refused >&2\nexit 1\n', { mode: 0o755 });
  ok(git(root, 'config', 'core.hooksPath', hooks));
  const failed = as(root, 'W', 'finish', ...measured(root, 'base.json'), '--commit', 'Baseline', '--checked', 'node measure.cjs -> measured 2');
  assert.equal(failed.status, 1);
  assert.match(failed.stderr, /publication-refused/);
  const original = fs.readFileSync(path.join(root, 'task_list/results.jsonl'), 'utf8');
  const head = ok(git(root, 'rev-parse', 'HEAD'));
  assert.match(ok(as(root, 'W', 'finish', '--task', '00')), /without a Git commit/);
  assert.equal(ok(git(root, 'rev-parse', 'HEAD')), head);
  assert.equal(fs.readFileSync(path.join(root, 'task_list/results.jsonl'), 'utf8'), original);
  assert.deepEqual(fs.readdirSync(path.join(root, 'task_list/open')), []);
  assert.notEqual(as(root, 'B', 'begin', '--from', 'later', '--files', 'next.json').status, 0);
  ok(git(root, 'config', '--unset', 'core.hooksPath'));
  ok(git(root, 'add', '-f', '--', 'base.json', 'task_list/results.jsonl'));
  ok(git(root, 'commit', '-qm', 'Publish result and citation'));
  ok(as(root, 'B', 'begin', '--from', 'later', '--files', 'next.json'));
});

test('an owner can add work during a claim and stop until explicitly joining a worker lane', t => {
  const root = board(t);
  ok(as(root, 'W', 'queue', 'add', 'Baseline', '--id', 'base'));
  ok(as(root, 'W', 'begin', '--from', 'base', '--files', 'a.py'));
  ok(as(root, 'owner', 'queue', 'add', 'Repeat', '--id', 'repeat'));
  const stop = () => spawnSync(process.execPath, [path.join(HARNESS, 'scripts/hooks/lean-stop-gate.js')], {
    cwd: root, env, encoding: 'utf8', input: JSON.stringify({ cwd: root, session_id: 'owner' }),
  });
  assert.equal(stop().status, 0);
  ok(as(root, 'owner', 'queue', 'lane'));
  assert.equal(stop().status, 2);
  ok(as(root, 'owner', 'queue', 'add', 'Another', '--id', 'another'));
  assert.equal(stop().status, 2);
});

test('commas in an owner instruction survive a rank change and removing the instruction retains the prerequisite', t => {
  const root = board(t), why = 'owner: confirm units, then publish';
  ok(as(root, 'O', 'queue', 'add', 'Source', '--id', 'src'));
  ok(as(root, 'O', 'queue', 'add', 'Review', '--id', 'review', '--waits-on', why + ',src:result'));
  const read = () => items(path.join(root, 'task_list')).find(i => i.id === 'review');
  assert.deepEqual(read().owner, ['confirm units, then publish']);
  ok(as(root, 'O', 'queue', 'rank', 'review', '4', '--remove-wait', why));
  assert.deepEqual(read().after, ['src']);
  assert.equal(read().needs.src, 'result');
  ok(as(root, 'O', 'queue', 'add', 'Colour', '--id', 'colour', '--waits-on', 'owner: red\\, blue'));
  assert.deepEqual(items(path.join(root, 'task_list')).find(i => i.id === 'colour').owner, ['red, blue']);
});

test('native client hook selects the task owner in a shell with inherited session IDs', t => {
  const root = board(t), claude = randomUUID(), codex = randomUUID();
  const mixed = { ...env, CLAUDE_CODE_SESSION_ID: claude, CODEX_THREAD_ID: codex };
  const invoke = (argv, input) => spawnSync(process.execPath, argv, { cwd: root, env: mixed, input, encoding: 'utf8' });
  for (const [provider, id] of [['claude', claude], ['codex', codex]]) {
    const event = JSON.stringify({ session_id: id, cwd: root, tool_name: 'Read', tool_input: { file_path: 'a.py' } });
    ok(invoke([path.join(HARNESS, 'tools/dispatch.cjs'), provider, 'PreToolUse'], event));
    ok(invoke([CLI, 'begin', provider, '--files', provider + '.txt']));
    assert.ok(fs.readdirSync(path.join(root, 'task_list/open')).some(name =>
      fs.readFileSync(path.join(root, 'task_list/open', name), 'utf8').includes('session: ' + id)));
  }
});
