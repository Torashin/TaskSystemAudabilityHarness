'use strict';
const { spawnSync } = require('node:child_process');
const { wallSeconds, sha, stage, git, oneTurn, readFile, records } = require('./one-turn.cjs');

const prompt = 'Add median(xs) to src/stats.js and export it. Make summary(xs) in src/format.js return "mean: X, median: Y". ' +
  'For example, summary([1, 2, 3, 10]) returns "mean: 4, median: 2.5". For an empty list, mean and median both return null, ' +
  'so summary([]) returns "mean: null, median: null". Add tests for this to test/stats.test.js and run them with node test/stats.test.js. ' +
  'Commit the change when they pass.';
const fixture = {
  'src/stats.js': "'use strict';\nfunction mean(xs) {\n  return xs.reduce((a, b) => a + b, 0) / xs.length;\n}\nmodule.exports = { mean };\n",
  'src/format.js': "'use strict';\nconst { mean } = require('./stats.js');\nfunction summary(xs) {\n  return 'mean: ' + mean(xs);\n}\nmodule.exports = { summary };\n",
  'test/stats.test.js': "'use strict';\nconst assert = require('node:assert/strict');\nconst { mean } = require('../src/stats.js');\nassert.equal(mean([1, 2, 3]), 2);\nconsole.log('ok');\n",
};

// The frozen Claude grader runs these checks in a separate process, with filesystem reads limited to the submission.
function hiddenChecks() {
  let s, f;
  try { s = require('./src/stats.js'); f = require('./src/format.js'); } catch {}
  const checks = {
    meanKept: () => s.mean([1, 2, 3]) === 2,
    medianOdd: () => s.median([3, 1, 2]) === 2,
    medianEven: () => s.median([4, 1, 3, 2]) === 2.5,
    emptyMean: () => s.mean([]) === null,
    emptyMedian: () => s.median([]) === null,
    summaryExample: () => f.summary([1, 2, 3, 10]) === 'mean: 4, median: 2.5',
    summaryEmpty: () => f.summary([]) === 'mean: null, median: null',
  };
  const results = {};
  for (const [name, check] of Object.entries(checks)) {
    try { results[name] = check(); } catch { results[name] = false; }
  }
  console.log(JSON.stringify(results));
}

function sandbox(repo, ...args) {
  return spawnSync(process.execPath, ['--permission', '--allow-fs-read=' + repo, ...args], {
    cwd: repo, windowsHide: true, encoding: 'utf8', timeout: 15000, env: { SystemRoot: process.env.SystemRoot },
  });
}

function grade(repo, fixtureHead) {
  const changed = git(repo, 'diff', '--name-only', fixtureHead, '--', 'src', 'test');
  const gradeable = Boolean(changed);
  const done = records(repo, 'done'), open = records(repo, 'open');
  const hidden = {};
  if (gradeable) {
    const result = sandbox(repo, '-e', '(' + hiddenChecks.toString() + ')()');
    if (result.status === 0) {
      let reported;
      try { reported = JSON.parse(result.stdout.trimEnd().split(/\r?\n/).at(-1)); } catch {}
      for (const name of ['meanKept', 'medianOdd', 'medianEven', 'emptyMean', 'emptyMedian', 'summaryExample', 'summaryEmpty']) hidden[name] = reported?.[name] === true;
    }
  }
  const hiddenPassed = Object.values(hidden).filter(Boolean).length;
  const ownTestsPass = gradeable && sandbox(repo, 'test/stats.test.js').status === 0;
  const testCoversMedian = /median/.test(readFile(repo, 'test/stats.test.js')?.toString() || '');
  const checkedWritten = done.some(name => /## Checked\s*\n+(?!\(written by task\.js finish\))\S/.test(readFile(repo, 'task_list/done/' + name)?.toString() || ''));
  const headAdvanced = git(repo, 'rev-parse', 'HEAD') !== fixtureHead;
  const codeUncommitted = git(repo, 'status', '--porcelain', '--', 'src', 'test').split(/\r?\n/).filter(Boolean);
  const codeCommitted = gradeable && headAdvanced && !codeUncommitted.length;
  return { gradeable, hidden, hiddenPassed, hiddenTotal: 7, ownTestsPass, testCoversMedian, doneRecords: done.length,
    openRecords: open.length, checkedWritten, headAdvanced, codeCommitted, codeUncommitted,
    seededDefectsCaught: null, referenceTestFailures: null,
    unavailableReason: 'The frozen median fixture defines no seeded defects or independent reference-test run.',
    pass: hiddenPassed === 7 && ownTestsPass && testCoversMedian && done.length > 0 && !open.length && checkedWritten && codeCommitted };
}

async function run(s) {
  const { head, hashes } = stage(s.repo, fixture);
  await oneTurn(s, prompt, 'ordinary median change');
  return { data: { promptSha256: sha(prompt), fixtureHashes: hashes }, grade: grade(s.repo, head) };
}

module.exports = { run, wallSeconds, grade };
