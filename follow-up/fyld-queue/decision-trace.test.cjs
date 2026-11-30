'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const { actions, summarize } = require('./decision-trace.cjs');

const say = (id, cacheRead, ...calls) => ({ type: 'assistant', message: { id, usage: { cache_read_input_tokens: cacheRead, output_tokens: 5 },
  content: calls.map(([toolId, name, input]) => ({ type: 'tool_use', id: toolId, name, input })) } });
const back = (toolId, content, is_error = false) => ({ type: 'user', message: { content: [{ type: 'tool_result', tool_use_id: toolId, content, is_error }] } });
const T = 'node "$env:CLAUDE_CONFIG_DIR/task-system/task.js" ';

test('a command is labelled by what it does', () => {
  const shell = command => actions({ name: 'PowerShell', input: { command } });
  assert.deepEqual(shell(T + 'begin --from repair --files a.cjs'), ['task', 'task:begin']);
  assert.deepEqual(shell(T + 'queue status'), ['task', 'task:status']);
  assert.deepEqual(shell(T + 'finish --item repair --verdict adopted --run node check.cjs'), ['task', 'task:finish', 'finish-run']);
  assert.deepEqual(shell('node check.cjs; "exit=$LASTEXITCODE"'), ['check']);
  assert.deepEqual(shell('node .\\cache\\test\\createCache.test.js'), ['check']);
  assert.deepEqual(shell('cd "C:\\r\\intervals"; node test/merge.test.js 2>&1 | Select-String -Pattern "^# (pass|fail)|^not ok"'), ['check']);
  assert.deepEqual(shell('git commit -q -m "Ran node check.cjs; 3 passed"'), ['commit']);
  assert.deepEqual(shell('git add a.cjs; git commit -q -m "Fix"'), ['commit']);
  assert.deepEqual(shell('git status --short'), []);
  assert.deepEqual(actions({ name: 'Edit', input: { file_path: 'C:\\r\\cache\\src\\index.js' } }), ['source-edit']);
  assert.deepEqual(actions({ name: 'Write', input: { file_path: 'C:/r/cache/test/more.test.js' } }), ['test-edit']);
  assert.deepEqual(actions({ name: 'Write', input: { file_path: 'C:/r/QUEUE.md' } }), ['note']);
});

test('a trace is counted by request, with repeated checks and failed commits visible', () => {
  const events = [
    say('m1', 100, ['t1', 'Read', { file_path: 'C:/r/calibrate.cjs' }], ['t2', 'PowerShell', { command: T + 'begin --from repair --files calibrate.cjs' }]),
    say('m1', 100), back('t1', 'source'), back('t2', 'Task 00 begun'),
    say('m2', 200, ['t3', 'Edit', { file_path: 'C:/r/calibrate.cjs' }]), back('t3', 'ok'),
    say('m3', 300, ['t4', 'PowerShell', { command: 'node check.cjs' }]), back('t4', '3 passed'),
    say('m4', 400, ['t5', 'PowerShell', { command: 'node check.cjs' }], ['t8', 'PowerShell', { command: 'node cache/test/c.test.js' }],
      ['t9', 'PowerShell', { command: 'node ledger/test/l.test.js' }]),
    back('t5', 'calibration failed', true), back('t8', '# pass 12\n# fail 0'), back('t9', '# pass 3\n# fail 2'),
    say('m5', 500, ['t6', 'PowerShell', { command: "git commit -m @'\nFix \"3 passed\"\n'@" }]), back('t6', "error: pathspec 'passed' did not match any file(s) known to git"),
    say('m6', 600, ['t7', 'PowerShell', { command: 'git commit -q -m "Fix"' }]), back('t7', '[master 1a2b3c4] Fix'),
  ];
  const s = summarize(events);
  assert.deepEqual([s.requests, s.toolCalls, s.cacheRead], [6, 9, 2100]);
  assert.deepEqual([s.requestsBeforeFirstSourceEdit, s.requestsAfterLastEdit], [1, 4]);
  assert.deepEqual([s.taskRequests, s.taskRequestCacheRead, s.taskVerbs], [1, 100, { begin: 1 }]);
  assert.deepEqual([s.checks, s.greenChecks, s.commits, s.failedCommits, s.failedToolCalls], [4, 2, 2, 1, 2]);
  assert.equal(summarize([]).requestsBeforeFirstSourceEdit, null);
});
