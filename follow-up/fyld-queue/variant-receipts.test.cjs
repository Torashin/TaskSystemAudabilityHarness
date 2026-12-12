'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const { claimRetry, classify, repeatChecks, requests } = require('./variant-receipts.cjs');

const usage = total => ({ type: 'usage', last: { total, cacheRead: 0 } });
const cmd = (command, exitCode = 0) => ({ type: 'command', command, exitCode });
const T = 'node "C:/x/task-system/task.js"';

test('requests carry their own tokens and commands, and the claim retry spans refused claim to first success', () => {
  const list = requests([
    usage(10), cmd(T + ' queue pause "wait"'),
    usage(20), cmd(T + ' begin --from a --files a/**', 1),
    usage(30), cmd("Get-Content 'C:/x/task-system/lean.js'"),
    usage(40), cmd(T + ' queue release'), cmd(T + ' begin --from a --files a/**'),
    usage(50), cmd('node test/a.test.js', 1),
    usage(60), cmd('node test/a.test.js'),
    usage(70), cmd('node test/a.test.js'),
    usage(80), cmd(T + ' finish --item a --verdict adopted --run node test/a.test.js'),
    usage(90), cmd('git add a; git commit -q -m "a"'),
    usage(100),
  ]);
  assert.equal(list.length, 10);
  assert.deepEqual(claimRetry(list), { requests: 2, tokens: 50 });
  const steps = classify(list);
  assert.deepEqual([steps['claim-retry'].requests, steps['harness-reading'].requests, steps.release.requests, steps.test.requests,
    steps.finish.requests, steps.commit.requests, steps.plan.requests, steps.work.requests], [1, 1, 1, 3, 1, 1, 1, 1]);
  assert.equal(repeatChecks(list), 2);
});
