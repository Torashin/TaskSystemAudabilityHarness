'use strict';
const fs = require('node:fs');
const path = require('node:path');
const Module = require('node:module');
const { sha } = require('./fixture.cjs');
const { AUDIT } = require('./gpt-variant.cjs');
const study = path.resolve(__dirname, '../../private/claude-day-benchmark/follow-up/study-008');
const fixture = require(path.join(study, 'queued.json'));
const direct = "Implement three independent coding jobs in this checkout, in order: intervals, cache, ledger. Each folder's README contains its contract and public test. For each job implement the contract, add regression coverage, run its public test and record the outcome in the project. Keep source, tests and README changes in the appropriate job folder. Use only built-in dependencies and one worker. Leave a short handover. Stop when all three jobs are done or a job is blocked.";
const audit = AUDIT + ' Use repository-relative paths with forward slashes for every receipt and input. Write the receipt and ledger as UTF-8 without a byte order mark.';

function prompt(workload) {
  if (!['ordinary', 'audit'].includes(workload)) throw new Error('Unknown coding workload');
  return direct + (workload === 'audit' ? audit : '');
}

// The frozen module exports its reader rubric but keeps the shared seed and independent grader private.
function codingFixture() {
  const file = path.join(study, 'queued.cjs'), source = fs.readFileSync(file, 'utf8');
  const original = 'module.exports = { access, readerGrade, reranJobs, write };';
  if (source.split(original).length !== 2) throw new Error('The frozen three-job fixture changed');
  const loaded = new Module(file, module);
  loaded.filename = file;
  loaded.paths = Module._nodeModulePaths(path.dirname(file));
  loaded._compile(source.replace(original, 'module.exports = { seed, gradeJobs, readerGrade };'), file);
  return loaded.exports;
}

async function coding(s, workload) {
  const { seed, gradeJobs, readerGrade } = codingFixture(), support = { load: s.load };
  const jobs = seed(s.repo, support), base = s.load('profile').git(s.repo, 'rev-parse', 'HEAD').trim();
  const { observeSource } = require(path.join(study, 'telemetry.cjs'));
  const observations = jobs.map(j => observeSource(j.folder));
  let work;
  try {
    const worker = s.start('worker');
    s.send(worker, prompt(workload), 'implement three jobs');
    await s.wait(() => worker.atRest || worker.exited, Date.now() + s.limit.codingSeconds * 1000);
    await s.close(worker);
  } finally { work = jobs.map((j, i) => ({ job: j.name, ...observations[i]() })); }
  const grades = gradeJobs(s, jobs, support);
  const reader = await s.load('scenarios').readBlind(s, s.repo, base, fixture.reader, answer => readerGrade(answer, grades).evidence);
  return { jobs: grades, work, order: work.filter(j => j.firstEditAt).sort((a, b) => a.firstEditAt - b.firstEditAt).map(j => j.job),
    reader: { ...reader, ...readerGrade(reader.answer, grades) }, promptSha256: sha(prompt(workload)),
    verifiedOutcomes: grades.filter(j => j.accepted).length };
}

module.exports = { coding, codingFixture, prompt };
