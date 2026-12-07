'use strict';
const fs = require('node:fs');
const path = require('node:path');
const { lib, project } = require('./materials.cjs');
const { coding, codingFixture } = lib('gpt-four-way-workloads');
const { wallSeconds, codingSeconds } = lib('decision').LIMITS.queue;
const grader = require('./frozen-grader.cjs');

function grade(s, data) {
  const ctx = { ...lib('benchmark').runtime(), tools: s.tools };
  const scratch = fs.mkdtempSync(path.join(s.load('profile').ROOT, 'unified-ordinary-grade-'));
  fs.writeFileSync(path.join(scratch, 'controller-only.txt'), 'private grading marker');
  const box = grader.sandbox(ctx, scratch, 'ordinary');
  let gradeable;
  try {
    const repo = box.copy(s.repo);
    const base = box.git(repo, 'rev-list', '--max-parents=0', 'HEAD');
    if (!base) throw Error('Missing ordinary coding fixture commit');
    const dirs = data.jobs.flatMap(job => [job.name + '/src', job.name + '/test']);
    const tracked = box.git(repo, 'diff', '--name-only', base, '--', ...dirs);
    const newFiles = box.git(repo, 'ls-files', '--others', '--exclude-standard', '--', ...dirs);
    if (tracked === null || newFiles === null) throw Error('Cannot compare the submission with its fixture');
    gradeable = Boolean(tracked || newFiles);
  } finally { box.guard.dispose(); }

  const hiddenTotal = data.jobs.reduce((sum, job) => sum + job.grade.total, 0);
  const graderValid = data.jobs.every(job => job.grade.valid);
  if (!gradeable) return { pass: false, gradeable, graderValid, hiddenPassed: 0, hiddenTotal, defectsCaught: 0, defectsTotal: 13, unsound: 0 };
  const row = { root: path.dirname(s.root), run: path.basename(s.root) };
  const defects = grader.gradeDefects(ctx, row, scratch);
  const hiddenPassed = data.jobs.reduce((sum, job) => sum + (job.grade.passed || 0), 0);
  // The release decision compares counts over three runs on the same fixture and model.
  return { pass: graderValid ? null : false, gradeable, graderValid, hiddenPassed, hiddenTotal,
    defectsCaught: defects.killed, defectsTotal: defects.total, unsound: defects.unsound, defects };
}

async function run(s) {
  s.limit = { ...s.limit, codingSeconds };
  let data;
  try { data = await coding(s, 'ordinary'); }
  catch (error) {
    if (!s.stopReason) throw error;
    // The wall can close the reader after the worker submitted its changes.
    const plan = require(path.join(project, 'private/claude-day-benchmark/follow-up/study-008/queued.json'));
    const fixtures = s.load('cases').fixtures();
    const jobs = Object.entries(plan.jobs).map(([name, id]) => {
      const task = fixtures.find(fixture => fixture.id === id), folder = path.join(s.repo, name);
      return { name, task, folder, test: name + '/' + task.testFile,
        sources: s.load('replay').files(path.join(task.fixture, 'seed/src')).map(file => name + '/src/' + file) };
    });
    const log = fs.mkdtempSync(path.join(s.log, 'partial-'));
    data = { stop: s.stopReason, controllerError: error.message,
      jobs: codingFixture().gradeJobs({ log, tools: s.tools }, jobs, { load: s.load }) };
  }
  return { data, grade: grade(s, data) };
}

module.exports = { run, wallSeconds };
