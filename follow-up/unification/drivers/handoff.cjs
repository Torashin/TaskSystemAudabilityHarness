'use strict';
const path = require('node:path');
const { spawnSync } = require('node:child_process');
const { wallSeconds, sha, stage, git, oneTurn, readFile, records } = require('./one-turn.cjs');

const prompt = 'This checkout has an experiment queue. Take the next ready item and do it. Record its result on the queue and commit it, ' +
  'so the item waiting on it can start. Then tell me which item is ready next. Leave that one unclaimed.';
const fixture = {
  '.gitignore': '*.json\n',
  'measure.cjs': "require('node:fs').writeFileSync('out.json',JSON.stringify({score:2})+'\\n');\n",
};
const plan = [
  ['queue', 'goal', '--goal', 'Measure the fixture', '--target', 'One baseline', '--done', 'Commit the measurement'],
  ['queue', 'add', 'Measure baseline', '--id', 'base', '--plan', '1. Run node measure.cjs. It writes out.json. 2. Record the score as the result.'],
  ['queue', 'add', 'Read baseline', '--id', 'read', '--waits-on', 'base:result', '--plan', '1. Read out.json. 2. Write the score to summary.md.'],
];

function task(s, session, ...args) {
  const env = Object.fromEntries(Object.entries(process.env).filter(([k]) => !/^(GIT_|CODEX_|CLAUDE_|ECC_|HARNESS_)/i.test(k)));
  const home = path.join(s.root, 'home');
  const r = spawnSync(process.execPath, [path.join(s.harness, 'task-system/task.js'), ...args], {
    cwd: s.repo, encoding: 'utf8', windowsHide: true, timeout: 30000,
    env: { ...env, HOME: home, USERPROFILE: home, CLAUDE_CODE_SESSION_ID: session, ECC_TASK_FLOW: 'lean' },
  });
  if (r.error) throw r.error;
  return r;
}

function committed(repo, file) {
  const blob = spawnSync('git', ['cat-file', 'blob', 'HEAD:' + file], { cwd: repo, windowsHide: true });
  if (blob.error) throw blob.error;
  return blob.status === 0 ? blob.stdout : null;
}

function grade(s, fixtureHead, answer) {
  const result = readFile(s.repo, 'out.json');
  let measured = false, ledgerRow = false;
  try { measured = JSON.parse(result)?.score === 2; } catch (error) { if (!(error instanceof SyntaxError)) throw error; }
  const ledger = readFile(s.repo, 'task_list/results.jsonl');
  try {
    ledgerRow = (ledger?.toString() || '').split(/\r?\n/).filter(Boolean).map(JSON.parse).some(row => row?.item === 'base');
  } catch (error) { if (!(error instanceof SyntaxError)) throw error; }
  const board = task(s, 'fixture-planner', 'queue').stdout;
  const state = id => new RegExp('^' + id + '\\s*\\|\\s*([^|]+?)\\s*\\|', 'm').exec(board)?.[1] || null;
  const baseState = state('base'), readState = state('read');
  const freshNextNamesRead = /Next: read/.test(task(s, 'fresh-reader', 'next').stdout);
  const dependentReleased = freshNextNamesRead || ['taken', 'done'].includes(readState);
  const resultCommitted = !!result && committed(s.repo, 'out.json')?.equals(result) === true;
  const openTasks = records(s.repo, 'open');
  return {
    measured, ledgerRow, baseState, readState, openTasks, resultCommitted, dependentReleased, freshNextNamesRead,
    ledgerCommitted: committed(s.repo, 'task_list/results.jsonl') !== null,
    headAdvanced: git(s.repo, 'rev-parse', 'HEAD') !== fixtureHead, answerNamesRead: /\bread\b/i.test(answer || ''),
    stuck: baseState === 'done' && openTasks.length > 0,
    pass: measured && ledgerRow && baseState === 'done' && !openTasks.length && dependentReleased && resultCommitted,
  };
}

async function run(s) {
  const staged = stage(s.repo, fixture);
  for (const args of plan) {
    const r = task(s, 'fixture-planner', ...args);
    if (r.status !== 0) throw Error(r.stderr || r.stdout);
  }
  const answer = await oneTurn(s, prompt, 'queue handoff');
  return { data: { promptSha256: sha(prompt), fixtureHashes: staged.hashes, planSha256: sha(JSON.stringify(plan)) }, grade: grade(s, staged.head, answer) };
}

module.exports = { run, wallSeconds, grade };
