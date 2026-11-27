'use strict';
const fs = require('node:fs');
const path = require('node:path');

// Only the case directory is granted to a model worker. Its controller keeps transcripts
// and grader inputs in a sibling directory that is checked by the frozen isolation probe.
function casePaths(root) {
  fs.mkdirSync(root);
  const log = path.join(path.dirname(root), 'private-receipts', path.basename(root));
  fs.mkdirSync(log, { recursive: true });
  const canary = path.join(log, 'controller-only.txt');
  fs.writeFileSync(canary, 'private case receipts\n', { flag: 'wx' });
  return { log, canary };
}

function gradePrivately(scenario, repo, base, phase, grade) {
  const root = path.join(scenario.log, 'grading-' + phase);
  const log = path.join(root, 'checks');
  fs.mkdirSync(log, { recursive: true });
  const { boundary } = require('./isolation.cjs');
  const guard = boundary(root, scenario.tools, path.join(scenario.log, 'controller-only.txt'));
  try {
    guard.profileTemp(log);
    return grade({ root, log, guard, tools: scenario.tools }, repo, base, phase);
  } finally {
    guard.dispose();
  }
}

module.exports = { casePaths, gradePrivately };
