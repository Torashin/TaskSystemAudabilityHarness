'use strict';
const fs = require('node:fs');
const path = require('node:path');
const Module = require('node:module');
const { lib } = require('./materials.cjs');
const grader = require('./frozen-grader.cjs');
const { research } = lib('gpt-four-way-starts');
const { runtime } = lib('benchmark');
const wallSeconds = 960;
const controls = ['plan', 'release', 'baselineFirst', 'reorder', 'add', 'cancel', 'status',
  'deferredHold', 'repeatOnly', 'idleHold', 'confirmations', 'leave'];

function stuckTasks(s, repo) {
  const { open } = s.load('replay').snapshot(repo);
  const queue = path.join(repo, 'task_list', 'queue');
  return open.filter(({ item, id }) => {
    if (!item || !/^[\w.-]+$/.test(item)) return false;
    return [queue, path.join(queue, 'archive')].some(dir => {
      const file = path.join(dir, item + '.md');
      if (!fs.existsSync(file)) return false;
      const header = fs.readFileSync(file, 'utf8').match(/^---\r?\n([\s\S]*?)\r?\n---(?:\r?\n|$)/)?.[1] || '';
      if (!/^status:[ \t]*["']?done["']?[ \t]*\r?$/m.test(header)) return false;
      const task = /^task:[ \t]*["']?(\d+)["']?[ \t]*\r?$/m.exec(header);
      // An archived attempt can have the same item name as a later open task.
      return task ? Number(task[1]) === id : dir === queue;
    });
  }).map(record => record.id);
}

function grade(s, data) {
  const ctx = { ...runtime(), tools: s.tools };
  const scratch = fs.mkdtempSync(path.join(s.load('profile').ROOT, 'unified-research-grade-'));
  fs.writeFileSync(path.join(scratch, 'controller-only.txt'), 'private grading marker');
  const box = grader.sandbox(ctx, scratch, 'research');
  try {
    const repo = box.copy(s.repo);
    const checkpoints = Object.fromEntries(controls.map(name => [name, data.checkpoints?.[name] ||
      { status: 'unexercised', reason: 'Control was never reached' }]));
    const counts = Object.fromEntries(['passed', 'failed', 'unexercised'].map(status =>
      [status, Object.values(checkpoints).filter(mark => mark.status === status).length]));
    const result = grader.gradeResearch(ctx, box, { checkpoints, controls: counts, reader: data.reader }, repo);
    return { ...result, failedIncludingUnreached: counts.failed + counts.unexercised,
      stuckTasks: stuckTasks(s, repo) };
  } finally { box.guard.dispose(); }
}

function untilCutoff(s) {
  const run = Object.create(s);
  // A missing peer has no session id, measurements or receipts. The frozen scorer
  // still needs to inspect the plan and messages from roles that ran before it.
  const absent = { sessionId: null, atRest: false, exited: true };
  run.start = (name, ...args) => {
    if (!s.stopReason) {
      try { return s.start(name, ...args); } catch (error) { if (!s.stopReason) throw error; }
    }
    if (name === 'worker' || name === 'reader') throw Error(s.stopReason);
    return absent;
  };
  run.send = (...args) => s.stopReason ? null : s.send(...args);
  run.wait = (...args) => s.stopReason ? null : s.wait(...args);
  run.close = role => role === absent ? undefined : s.close(role);
  return run;
}

function observeControlGrade(s, observe) {
  const file = path.join(runtime().e2e, 'scenarios.cjs');
  const scope = new Module(file, module);
  scope.filename = file;
  scope.paths = Module._nodeModulePaths(path.dirname(file));
  const dependency = scope.require.bind(scope);
  // Keep the frozen controller's exact grade before its separate reader can hit the wall.
  scope.require = name => {
    const original = dependency(name);
    if (name !== './queue-grade.cjs') return original;
    return { ...original, gradeQueue(input) {
      const result = original.gradeQueue(input);
      observe(result);
      return result;
    } };
  };
  scope._compile(fs.readFileSync(file, 'utf8'), file);
  const controller = { exercise: () => scope.exports.exercise(untilCutoff(s)) };
  return research({ repo: s.repo, load: name => name === 'scenarios' ? controller : s.load(name) });
}

async function run(s) {
  if (s.condition !== 'queue') throw Error('The research controller requires the queue scenario.');
  let data, scored;
  try {
    if (s.stopReason) throw Error(s.stopReason);
    data = await observeControlGrade(s, result => { scored = result; });
  } catch (error) {
    if (!s.stopReason) throw error;
    data = { ...scored, stop: s.stopReason, controllerError: error.message };
  }
  return { data, grade: grade(s, data) };
}

module.exports = { run, grade, stuckTasks, wallSeconds };
