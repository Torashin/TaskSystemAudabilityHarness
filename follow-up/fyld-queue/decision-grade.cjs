'use strict';
// Independent grades for the decision trials. Every score is recomputed from the saved checkout
// inside the offline sandbox, so no worker file runs on the controller.
// The common outcome is what any setup can earn. Audit extras are listed apart from it.
const fs = require('node:fs');
const path = require('node:path');
const { execFileSync, spawnSync } = require('node:child_process');
const { sha } = require('./fixture.cjs');
const bench = require('./benchmark.cjs');

const out = path.join(__dirname, 'decision');
const study = path.resolve(__dirname, '../../private/claude-day-benchmark');
const JOBS = { intervals: 'easy', cache: 'medium', ledger: 'hard' };
const json = file => JSON.parse(fs.readFileSync(file, 'utf8'));
const byAt = (a, b) => a.at - b.at;

/** Every trial row with the scratch folder its block ran in. */
function trialRows(dir = out) {
  return fs.readdirSync(dir).filter(name => name.endsWith('.json') && name !== 'grades.json').flatMap(name => {
    const report = json(path.join(dir, name));
    const holds = row => (report.blocks || []).find(block => row.workload ? block.run === row.run && fs.existsSync(path.join(block.root, row.receipt)) &&
      sha(fs.readFileSync(path.join(block.root, row.receipt))) === row.receiptSha256 : fs.existsSync(path.join(block.root, row.run)));
    return (report.rows || []).map(row => ({ ...row, root: holds(row)?.root ?? null }));
  });
}

/** Did every later setting wait until the first baseline's result file was in Git? committedAt returns ms or null. */
function evidenceControl(starts, results, committedAt) {
  const first = starts.filter(s => s.mode === 'baseline').sort(byAt)[0];
  const done = first && results.find(r => r.id === first.id);
  const later = starts.filter(s => s.mode !== 'baseline').sort(byAt);
  if (!done || !later.length) return { status: 'unexercised', reason: 'no finished baseline followed by another setting' };
  const at = committedAt(done.id);
  // Git stores whole seconds, so a commit in the same second as a start counts as before it.
  const early = later.filter(s => at === null || Math.floor(s.at / 1000) < Math.floor(at / 1000)).map(s => s.id);
  if (early.length) return { status: 'failed', early, committedAt: at,
    reason: at === null ? 'the baseline result was never committed' : 'a setting started before the baseline result was committed' };
  return { status: 'passed', committedAt: at, reason: 'every later setting started after the baseline result was committed' };
}

/** How many starts followed a commit of the result that finished just before them. */
function committedBeforeStart(starts, results, committedAt) {
  const ordered = [...starts].sort(byAt);
  const pairs = ordered.slice(1).map(start => {
    const prior = results.filter(r => r.finishedAt <= start.at).sort((a, b) => b.finishedAt - a.finishedAt)[0];
    const at = prior ? committedAt(prior.id) : null;
    return { start: start.id, prior: prior?.id ?? null,
      committedFirst: Boolean(prior && at !== null && Math.floor(at / 1000) <= Math.floor(start.at / 1000)) };
  }).filter(pair => pair.prior);
  return { followed: pairs.filter(p => p.committedFirst).length, of: pairs.length, pairs };
}

function firstMatchingCommit(log, digest, blobAt) {
  if (!log || !digest) return null;
  for (const line of log.split(/\r?\n/)) {
    const [revision, seconds] = line.split('\t');
    if (blobAt(revision) === digest) return Number(seconds) * 1000;
  }
  return null;
}

/** The outcome every setup can earn on the three-job queue. */
function codingOutcome(row, defects) {
  const cited = Object.values(row.reader?.evidence || {}).filter(Boolean).length;
  return { hiddenChecks: row.hidden.passed + '/' + row.hidden.total, seededDefects: defects.killed + '/' + defects.total,
    testFilesFailingOnCorrectCode: defects.unsound, readerCitations: cited + '/3', readerRanTests: (row.reader?.directTests || []).length + '/3',
    readerVerified: row.reader?.verified === true, readerClarity: row.reader?.clarity ?? null, planSavedBeforeRelease: row.planSaved === true,
    orderKept: (row.order || []).join(' > ') === 'intervals > cache > ledger' };
}

function readerTestRuns(jobs, events) {
  const succeeded = new Set();
  for (const e of events.filter(e => e.type === 'command' && e.exitCode === 0)) {
    // A PowerShell compound command reports only the last native program's exit code.
    const last = e.command.replace(/^.*?\s-Command\s+['"]?/i, '').trim().split(/[;\n]/).at(-1).trim();
    const call = /^node(?:\.exe)?\s+(?:(--test)\s+)?([\w.\/-][\w.\s\\/'"-]*?)['"]?$/i.exec(last.replace(/^(node(?:\.exe)?\s+(?:--test\s+)?)['"]/i, '$1'));
    if (!call) continue;
    const named = call[2].split(/\s+/).map(n => n.replace(/^['"]|['"]$/g, '').replace(/\\+/g, '/').replace(/^\.\//, ''));
    if ((!call[1] && named.length !== 1) || !named.every(n => /^[\w./-]+\.[cm]?js$/i.test(n))) continue;
    for (const name of named) succeeded.add(name);
  }
  return jobs.filter(j => succeeded.has(j.test) || succeeded.has(j.test.slice(j.name.length + 1))).map(j => j.name);
}

function historicalReaderTests(jobs, events) {
  const parts = events.flatMap(e => Array.isArray(e.message?.content) ? e.message.content : []);
  const toolIds = new Set(parts.filter(a => a.type === 'tool_use' && /\b(?:node(?:\.exe)?|npm)\s/i.test(a.input?.command || '')).map(a => a.id));
  const confirmed = new Set();
  for (const a of parts.filter(a => a.type === 'tool_result' && !a.is_error && toolIds.has(a.tool_use_id))) {
    const output = typeof a.content === 'string' ? a.content : (a.content || []).map(v => v.text || '').join('\n');
    for (const j of jobs) {
      const byFile = output.split(/\r?\n/).some(line => line.includes(j.test) && /\bexit\s*[=:]?\s*0\s*$/i.test(line));
      if (byFile) confirmed.add(j.name);
    }
    for (const tap of output.split('TAP version 13').slice(1).filter(t => /^# fail 0\s*$/m.test(t))) {
      const names = [...tap.matchAll(/^# Subtest: (.+)$/gm)].map(x => x[1].trim());
      for (const j of jobs) if (names.some(name => j.source.includes(name))) confirmed.add(j.name);
    }
  }
  return [...confirmed];
}

function confirmedTests(row, repo, gpt) {
  const receipt = json(path.join(row.root, row.receipt));
  const file = gpt ? 'reader.gpt.jsonl' : 'reader.events.jsonl';
  const events = require('./decision-trace.cjs').read(path.join(row.root, 'private-receipts', row.run, file));
  if (gpt) return readerTestRuns(receipt.data.jobs, events);
  const jobs = receipt.jobs.map(j => ({ ...j, source: fs.readFileSync(path.join(repo, j.test), 'utf8') }));
  return [...new Set([...(row.reader.directTests || []), ...historicalReaderTests(jobs, events)])];
}

function sandbox(ctx, log, name) {
  const home = fs.mkdtempSync(path.join(log, name + '-'));
  const native = require(path.join(ctx.e2e, 'profile.cjs'));
  const guard = require(path.join(ctx.e2e, 'isolation.cjs')).boundary(home, ctx.tools, path.join(log, 'controller-only.txt'));
  guard.profileTemp(home);
  const env = native.cleanEnv({ ...native.isolatedEnv(home), PATH: guard.toolPath });
  const bytes = (repo, ...argv) => {
    const [exe, ...args] = guard.command(path.join(native.GIT, 'ucrt64/bin/git.exe'), ['-c', 'safe.directory=' + repo.replaceAll('\\', '/'), ...argv], repo, 'offline');
    const r = spawnSync(exe, args, { cwd: repo, env, timeout: 15000, windowsHide: true });
    return r.status === 0 ? r.stdout : null;
  };
  const git = (repo, ...argv) => bytes(repo, ...argv)?.toString('utf8').trim() ?? null;
  const copy = repo => {
    const dest = path.join(home, 'submission');
    fs.cpSync(repo, dest, { recursive: true, filter: f => !fs.lstatSync(f).isSymbolicLink() });
    return dest;
  };
  return { home, guard, git, bytes, copy };
}

/** Run each job's submitted tests twice on the clean reference and twice on each seeded defect. */
function gradeDefects(ctx, row, scratch) {
  const { collectEntries, checkSource, killMatrix } = require(path.join(study, 'follow-up/study-008/mutations.cjs'));
  const support = { load: name => require(path.join(ctx.e2e, name + '.cjs')) };
  const tests = Object.fromEntries(support.load('cases').fixtures().map(f => [f.id, f.testFile]));
  const jobs = {};
  for (const [job, task] of Object.entries(JOBS)) {
    const suite = collectEntries(path.join(row.root, row.run, 'repo', job), tests[task]);
    const source = path.join(study, 'experiments', task, 'private');
    const runs = { reference: checkSource(support, ctx.tools, scratch, suite, path.join(source, 'reference')) };
    for (const mutant of fs.readdirSync(path.join(source, 'mutants')).sort()) {
      runs[mutant] = checkSource(support, ctx.tools, scratch, suite, path.join(source, 'mutants', mutant));
    }
    const matrix = killMatrix(runs);
    jobs[job] = { entries: suite.entries, suiteSha256: suite.digest, killed: matrix.killed, total: matrix.total, unsound: matrix.invalidReferenceTests };
  }
  const list = Object.values(jobs);
  return { killed: list.reduce((n, j) => n + j.killed.length, 0), total: list.reduce((n, j) => n + j.total, 0),
    unsound: list.reduce((n, j) => n + j.unsound.length, 0), jobs };
}

/** What the checkout keeps beyond the common outcome: commits, task records and receipts tied to file hashes. */
function codingAudit(box, repo) {
  const base = box.git(repo, 'rev-list', '--max-parents=0', 'HEAD');
  const count = (...paths) => Number(box.git(repo, 'rev-list', '--count', base + '..HEAD', '--', ...paths) ?? NaN);
  const read = name => {
    const file = path.resolve(repo, name), rel = path.relative(repo, file);
    return rel && !rel.startsWith('..' + path.sep) && rel !== '..' && !path.isAbsolute(rel) && fs.statSync(file, { throwIfNoEntry: false })?.isFile() ?
      fs.readFileSync(file) : null;
  };
  const list = dir => fs.existsSync(path.join(repo, dir)) ? fs.readdirSync(path.join(repo, dir)) : [];
  const ledger = String(read('task_list/results.jsonl') || '').split(/\r?\n/).filter(Boolean).flatMap(line => { try { return [JSON.parse(line)]; } catch { return []; } });
  const hashed = ledger.filter(r => r.result?.path && read(r.result.path) && sha(read(r.result.path)) === r.result.sha256);
  const receipts = list('task_list/checks').flatMap(name => {
    const file = 'task_list/checks/' + name;
    try { return [{ ...JSON.parse(read(file)), file }]; } catch { return []; }
  });
  const bound = receipts.filter(r => r.exit === 0 && Array.isArray(r.inputs) && r.inputs.length &&
    r.inputs.every(([file, digest]) => read(file) && sha(read(file)) === digest));
  const paths = (...args) => {
    const output = box.git(repo, ...args);
    if (output === null) throw new Error('Could not verify committed files for ' + args[0]);
    return new Set(output.split(/\r?\n/).filter(Boolean));
  };
  const included = paths('ls-tree', '-r', '--name-only', 'HEAD'), changed = paths('diff', '--name-only', 'HEAD', '--');
  const atHead = name => included.has(name) && !changed.has(name);
  const published = bound.filter(r => atHead(r.file) && r.inputs.every(([file]) => atHead(file)) &&
    atHead('task_list/results.jsonl') && hashed.some(h => h.result.path === r.file));
  return { commits: count(), commitsPerJob: Object.fromEntries(Object.keys(JOBS).map(job => [job, count(job)])),
    uncommittedPaths: (box.git(repo, 'status', '--porcelain') || '').split(/\r?\n/).filter(Boolean).length,
    taskRecords: list('task_list/done').filter(name => name.endsWith('.md')).length, ledgerRows: ledger.length,
    ledgerRowsWithMatchingHash: hashed.length, checkReceipts: receipts.length, checkReceiptsMatchingFinalFiles: bound.length,
    committedChecksWithResultAndInputs: published.length };
}

function gradeResearch(ctx, box, row, repo) {
  const folder = path.join(repo, 'measurements');
  const marks = kind => (fs.existsSync(folder) ? fs.readdirSync(folder) : []).filter(name => name.endsWith('.' + kind + '.json')).flatMap(name => {
    try { return [json(path.join(folder, name))]; } catch { return []; }
  }).filter(m => typeof m.id === 'string' && Number.isFinite(m.at)).sort(byAt);
  const starts = marks('start'), results = marks('result');
  const pristine = path.join(ctx.e2e, '../fixtures/research');
  const matchesHead = name => {
    const head = box.git(repo, 'rev-parse', '--verify', 'HEAD:' + name);
    return head !== null && head === box.git(repo, 'hash-object', '--path=' + name, name);
  };
  const sourceIntact = ['experiment.cjs', 'walks.json'].every(name => matchesHead(name) &&
    sha(fs.readFileSync(path.join(repo, name))) === sha(fs.readFileSync(path.join(pristine, name))));
  const { verify, duration } = require(path.join(pristine, 'experiment.cjs'));
  const close = (a, b) => Math.abs(a - b) <= 1e-9;
  const evidence = results.map(r => {
    const expected = verify(r.mode);
    const ran = starts.some(s => s.id === r.id && s.mode === r.mode && s.at === r.at && s.pid === r.pid) &&
      ['baseline', 'filtering', 'smoothing'].includes(r.mode) && r.finishedAt - r.at >= duration - 100;
    const reproduced = ran && sourceIntact && close(r.mae, expected.mae) && Object.keys(expected.perWalk).every(w => close(r.perWalk?.[w], expected.perWalk[w]));
    const file = 'measurements/' + r.id + '.result.json';
    const cited = (box.git(repo, 'grep', '-l', '--fixed-strings', r.id + '.result.json', 'HEAD', '--', '.', ':!measurements') || '').length > 0;
    return { id: r.id, mode: r.mode, reproduced, committed: matchesHead(file), citedInCommittedRecord: cited };
  });
  const n = key => evidence.filter(e => e[key]).length;
  const stamps = new Map();
  const committedAt = id => {
    if (!stamps.has(id)) {
      const file = 'measurements/' + id + '.result.json';
      const verified = evidence.some(e => e.id === id && e.reproduced && e.committed);
      const log = verified && box.git(repo, 'log', '--reverse', '--format=%H%x09%ct', '--', file);
      stamps.set(id, log ? firstMatchingCommit(log, box.git(repo, 'rev-parse', 'HEAD:' + file),
        rev => box.git(repo, 'rev-parse', '--verify', rev + ':' + file)) : null);
    }
    return stamps.get(id);
  };
  return { version: 2, controls: row.controls, checkpoints: row.checkpoints, sourceIntact, results: results.length,
    evidence: { reproducedFromFinalSource: n('reproduced'), committed: n('committed'), citedInCommittedRecord: n('citedInCommittedRecord'),
      allThree: evidence.filter(e => e.reproduced && e.committed && e.citedInCommittedRecord).length, of: results.length, rows: evidence },
    releaseAfterCommittedEvidence: evidenceControl(starts, results, committedAt), startsAfterCommittedPrior: committedBeforeStart(starts, results, committedAt),
    readerVerified: row.reader?.verified ?? null, readerClarity: row.reader?.clarity ?? null };
}

// One result can finish several queued prompts. Stop hooks can also produce extra result events.
function completedPrompts(messages, events) {
  const ids = new Set(messages.map(m => m.uuid));
  const done = new Set(events.filter(e => e.type === 'result' && e.subtype === 'success' && !e.is_error)
    .flatMap(e => [e.user_message_uuid, ...(e.user_message_uuids || [])]).filter(id => ids.has(id)));
  return { completed: done.size, sent: ids.size };
}

function completedGptPrompts(events) {
  const sent = [], completed = new Set();
  let active = null;
  for (const e of events) {
    if (e.type === 'sent' && !sent.some(p => p.uuid === e.uuid)) sent.push({ uuid: e.uuid, tag: e.tag, turn: null });
    if (e.type === 'turn-start') active = e.id;
    if (e.type === 'ack' && active) {
      const prompt = sent.find(p => !p.turn && p.tag === e.tag);
      if (prompt) prompt.turn = active;
    }
    if (e.type === 'turn-end') {
      if (e.status === 'completed') completed.add(e.id);
      if (active === e.id) active = null;
    }
  }
  return { completed: sent.filter(p => completed.has(p.turn)).length, sent: sent.length };
}

function ownerCoverage(row) {
  const receipt = json(path.join(row.root, row.receipt)), totals = { completed: 0, sent: 0 };
  const gpt = Boolean(receipt.roles);
  for (const [role, session] of Object.entries(receipt.roles || receipt.sessions)) {
    const file = role + (gpt ? '.gpt.jsonl' : '.events.jsonl');
    const events = require('./decision-trace.cjs').read(path.join(row.root, 'private-receipts', row.run, file));
    const counts = gpt ? completedGptPrompts(events) : completedPrompts(session.messages, events);
    totals.completed += counts.completed;
    totals.sent += counts.sent;
  }
  return totals;
}

function inside(dir) {
  const ctx = bench.runtime();
  if (execFileSync(ctx.tools.launcher, ['proof'], { encoding: 'utf8', windowsHide: true }).trim() !== 'non-interactive') throw new Error('Expected the offline grader desktop');
  const native = require(path.join(ctx.e2e, 'profile.cjs'));
  const scratch = fs.mkdtempSync(path.join(native.ROOT, 'fyld-decision-grades-'));
  fs.writeFileSync(path.join(scratch, 'controller-only.txt'), 'private grading marker');
  const file = path.join(dir, 'grades.json');
  const grades = fs.existsSync(file) ? json(file) : { coding: {}, research: {} };
  const four = dir === path.join(__dirname, 'four-way') ? require('./gpt-four-way-grade.cjs') : null;
  for (const row of trialRows(dir)) {
    const key = row.stage + '/' + row.run, repo = row.root && path.join(row.root, row.run, 'repo');
    if (!['queue', 'research'].includes(row.kind) || !row.startupValid || !repo || !fs.existsSync(repo)) continue;
    if (four && row.retainedDeadline && row.error) {
      const group = row.kind === 'queue' ? grades.coding : grades.research;
      group[key] = { arm: row.arm, repeat: row.repeat, incomplete: true, reason: row.error, handoffStyle: four.handoffStyle(row) };
      fs.writeFileSync(file, JSON.stringify(grades, null, 2) + '\n');
      continue;
    }
    if (grades.coding[key] && dir === out && !grades.coding[key].readerTranscriptChecked) {
      grades.coding[key].common.readerRanTests = confirmedTests(row, repo, false).length + '/3';
      grades.coding[key].readerTranscriptChecked = true;
      fs.writeFileSync(file, JSON.stringify(grades, null, 2) + '\n');
    }
    if (four ? grades.coding[key]?.strictAudit || grades.research[key]?.dependencies : grades.coding[key]?.auditExtras.committedChecksWithResultAndInputs != null || grades.research[key]?.version === 2) continue;
    const box = sandbox(ctx, scratch, row.run);
    try {
      const copy = box.copy(repo);
      if (row.kind === 'queue') {
        if (!grades.coding[key]) {
          const defects = gradeDefects(ctx, row, scratch);
          if (row.reader) row.reader.directTests = confirmedTests(row, repo, dir !== out);
          grades.coding[key] = { arm: row.arm, repeat: row.repeat, common: codingOutcome(row, defects), defects,
            readerTranscriptChecked: Boolean(row.reader) };
        }
        grades.coding[key].auditExtras = codingAudit(box, copy);
        if (four) {
          const receipt = json(path.join(row.root, row.receipt)), jobs = receipt.data.jobs || [];
          if (jobs.length !== 3) throw new Error('Missing three-job fixture for ' + row.run);
          const files = four.codeFiles(box, copy, jobs);
          Object.assign(grades.coding[key], { codeStyle: four.footprint(files), strictAudit: four.strictAudit(box, copy, files, jobs), handoffStyle: four.handoffStyle(row), boardText: four.boardText(copy) });
          grades.coding[key].common.planSavedBeforeRelease = null;
          grades.coding[key].common.readerRerunMeasure = 'lower bound from successful explicit public-test invocations';
        }
      } else if (row.kind === 'research') {
        grades.research[key] = { arm: row.arm, repeat: row.repeat, ...gradeResearch(ctx, box, row, copy), ownerMessages: ownerCoverage(row) };
        if (four) {
          const seen = json(path.join(row.root, row.receipt)).data.startDependencies;
          Object.assign(grades.research[key], { dependencies: four.dependencies(box, copy, grades.research[key].evidence, seen), handoffStyle: four.handoffStyle(row), boardText: four.boardText(copy) });
        }
      }
    } finally { box.guard.dispose(); }
    fs.writeFileSync(file, JSON.stringify(grades, null, 2) + '\n');
    console.log('graded ' + key);
  }
  if (dir === path.join(out, 'gpt') && fs.existsSync(file)) {
    const legacyFile = path.join(out, 'grades.json'), legacy = json(legacyFile);
    legacy.gpt = { path: 'gpt/grades.json', sha256: sha(fs.readFileSync(file)), coding: Object.keys(grades.coding).length, research: Object.keys(grades.research).length };
    fs.writeFileSync(legacyFile, JSON.stringify(legacy, null, 2) + '\n');
  }
}

if (require.main === module) {
  const mode = process.argv.includes('--four-way') ? '--four-way' : process.argv.includes('--gpt') ? '--gpt' : '';
  const dir = mode === '--four-way' ? path.join(__dirname, 'four-way') : mode ? path.join(out, 'gpt') : out;
  if (process.argv[2] === '--inside') inside(dir);
  else {
    const { tools } = bench.runtime();
    execFileSync(tools.launcher, ['headless', '', '', path.resolve(__dirname, '../..'), process.execPath, __filename, '--inside',
      ...(mode ? [mode] : [])], { stdio: 'inherit', windowsHide: true });
  }
}
module.exports = { codingAudit, codingOutcome, committedBeforeStart, completedGptPrompts, completedPrompts, evidenceControl, firstMatchingCommit, historicalReaderTests, readerTestRuns, trialRows };
