'use strict';
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { spawnSync } = require('node:child_process');
const test = require('node:test');
const { CLI, env, ok, repo, writeGoal } = require('./queue-fixture.js');

// The release replay runs this same case against the CLI in a historical checkout.
function replay(t, cli) {
  const cwd = repo(t);
  writeGoal(cwd);
  const queue = (session, ...args) => spawnSync(process.execPath, [cli, 'queue', ...args], {
    cwd, env: { ...env, CLAUDE_CODE_SESSION_ID: session }, encoding: 'utf8', windowsHide: true,
  });
  const board = path.join(cwd, 'task_list', 'queue');
  const read = name => fs.readFileSync(path.join(board, name), 'utf8');
  const direction = 'Run filtering before smoothing.';
  ok(queue('W', 'add', 'Run smoothing', '--id', 'smoothing'));
  ok(queue('W', 'add', 'Run filtering', '--id', 'filtering', '--waits-on', 'smoothing:result,owner: inspect output'));
  ok(queue('O', 'rank', 'filtering', '1', '--steer', direction));
  ok(queue('O', 'pause', 'Waiting for my review'));
  const hold = read('STATE');
  const previous = read('filtering.md');
  for (const wait of ['unknown', 'owner: inspect output']) {
    const result = queue('W', 'rank', 'filtering', '1', '--remove-wait', wait, '--steer', direction);
    assert.notEqual(result.status, 0);
    assert.equal(read('filtering.md'), previous);
  }
  assert.notEqual(queue('W', 'rank', 'filtering', '1', '--steer', direction).status, 0);
  assert.equal(read('filtering.md'), previous);
  ok(queue('W', 'rank', 'filtering', '1', '--remove-wait', 'smoothing:result', '--steer', direction));
  const item = read('filtering.md');
  assert.match(item, /^rank: 1$/m);
  assert.match(item, /^rank_owner: O$/m);
  assert.match(item, /^waits_on: owner: inspect output$/m);
  assert.equal(read('STATE'), hold);
  const denied = queue('W', 'rank', 'filtering', '2', '--steer', direction);
  assert.notEqual(denied.status, 0);
  assert.match(denied.stderr, /owner session/);
  assert.equal(read('filtering.md'), item);
}

if (require.main === module) test('relaying a dependency change preserves the owner rank, wait and pause', t => replay(t, CLI));
module.exports = replay;
