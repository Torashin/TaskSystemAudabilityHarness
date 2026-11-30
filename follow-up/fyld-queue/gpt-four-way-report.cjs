'use strict';
const fs = require('node:fs');
const path = require('node:path');
const { createHash } = require('node:crypto');
const { table } = require('./decision-report.cjs');

const arms = ['stock', 'deployed', 'superpowers', 'candidate'];
const workloads = ['ordinary', 'audit', 'research'];
const fields = ['input', 'cacheRead', 'cacheCreation', 'output', 'total'];
const read = file => JSON.parse(fs.readFileSync(file, 'utf8'));
const usd = x => '$' + x.toFixed(5);
const num = x => x == null ? '—' : x.toLocaleString('en-GB', { maximumFractionDigits: 2 });
const sum = (list, fn) => list.reduce((a, r) => a + fn(r), 0);
const mean = (list, fn) => list.length ? sum(list, fn) / list.length : null;
const key = r => r.stage + '/' + r.run;
const names = r => [r.workload, r.arm, r.repeat];
const rateCost = (t, rates) => (t.input * rates.uncachedInput + t.cacheRead * rates.cachedInput + t.cacheCreation * rates.cacheWrite + t.output * rates.output) / 1e6;

function verifyRow(r, rates) {
  const roles = Object.values(r.roles || {});
  const priced = x => Number.isFinite(x.usd) && Math.abs(rateCost(x.tokens, rates) - x.usd) <= 1e-8;
  if (!roles.length || !fields.every(k => Number.isFinite(r.tokens[k]) && sum(roles, s => s.tokens[k]) === r.tokens[k]) ||
      sum(roles, s => s.requests) !== r.requests || !priced(r) || !roles.every(priced)) {
    throw new Error('Role totals or fixed-rate cost disagree with the trial: ' + r.run);
  }
  if (fields.slice(0, 4).reduce((n, k) => n + r.tokens[k], 0) !== r.tokens.total) throw new Error('Raw categories do not sum: ' + r.run);
}

function differences(rows, assessed = () => true) {
  const pairs = [];
  for (const workload of workloads) for (const arm of arms.slice(0, 3)) {
    for (const repeat of [1, 2]) {
      const current = rows.filter(r => r.workload === workload && r.repeat === repeat);
      const a = current.find(r => r.arm === arm), b = current.find(r => r.arm === 'candidate');
      if (a && b) pairs.push({ workload, arm, repeat, complete: a.meterComplete && b.meterComplete,
        quality: !assessed(a) || !assessed(b) ? 'quality evidence incomplete' :
          Object.keys(a.roles || {}).sort().join(',') === Object.keys(b.roles || {}).sort().join(',') ? 'graded, same roles' : 'graded, different roles ran',
        before: a.tokens.total, after: b.tokens.total, delta: b.tokens.total - a.tokens.total, usdDelta: b.usd - a.usd });
    }
  }
  return pairs;
}

function report(dir) {
  const frozen = read(path.join(dir, 'protocol.json')), grades = read(path.join(dir, 'grades.json'));
  const rates = frozen.usdPerMillionTokens, rows = [], attempts = [];
  for (const w of workloads) {
    const file = path.join(dir, w + '.json');
    if (!fs.existsSync(file)) continue;
    const ledger = read(file);
    for (const row of ledger.rows) {
      if (row.workload !== w) throw new Error('Wrong workload for ' + row.run);
      verifyRow(row, rates);
      const block = ledger.blocks.find(b => b.run === row.run && b.receipt &&
        createHash('sha256').update(fs.readFileSync(path.join(dir, b.receipt))).digest('hex') === row.receiptSha256);
      if (!block) throw new Error('Missing matching portable receipt for ' + row.run);
      if (!(grades.coding[key(row)] || grades.research[key(row)])) throw new Error('Missing independent grade: ' + row.run);
      rows.push(row);
    }
    attempts.push(...(ledger.invalidAttempts || []).map(r => ({ ...r, workload: w })));
  }
  if (new Set(rows.map(key)).size !== rows.length) throw new Error('Repeated trial ID');
  const grade = r => grades.coding[key(r)] || grades.research[key(r)];
  const pairs = differences(rows, r => !grade(r).incomplete);
  const lines = ['# Four-way GPT results', '', `The ledger contains ${rows.length} of 24 scheduled runs and ${attempts.length} additional ${attempts.length === 1 ? 'attempt' : 'attempts'}.`, '',
    `Raw tokens include cache reads. Prices per million tokens are $${rates.uncachedInput} for uncached input, $${rates.cachedInput} for reads, $${rates.cacheWrite} for cache creation and $${rates.output} for output. Trial totals include each role that ran, including the fresh stock reader when it started.`, ''];
  const cell = value => String(value ?? '—').replaceAll('|', '\\|').replace(/\s+/g, ' ').trim();
  const section = (title, columns, records) => { lines.push('## ' + title, '', table(columns, records.map(row => row.map(cell))), ''); };
  const metering = r => r.meterComplete ? (r.requestMeterComplete ? 'complete' : 'tokens complete, requests approximate') : 'lower bound';
  const profiles = read(path.join(dir, 'profiles.json')), preflight = read(path.join(dir, 'preflight.json'));
  section('Effective setup before model work', ['Setup', 'Fyld instruction bytes', 'Enabled non-system skills', 'Trusted hooks', 'Preflight model turns'], arms.map(arm => {
    const p = preflight[arm];
    return [arm, profiles[arm]?.instructionBytes ?? 0, num(p?.startup?.skills?.length), num(p?.startup?.hooks?.length), num(p?.modelTurns)];
  }));
  section('Per-run cost', ['Workload', 'Setup', 'Repeat', 'Uncached input', 'Cache read', 'Cache write', 'Output', 'Raw tokens', 'Requests', 'Completed turns', 'Seconds', 'USD', 'Meter'],
    rows.map(r => [...names(r), ...fields.map(k => num(r.tokens[k])), r.requests, r.completedTurns, num(r.seconds), usd(r.usd), metering(r)]));
  const means = [];
  for (const w of workloads) for (const arm of arms) {
    const runs = rows.filter(r => r.workload === w && r.arm === arm);
    if (runs.length) {
      const lower = runs.every(r => r.meterComplete) ? '' : '≥', approx = runs.every(r => r.requestMeterComplete) ? '' : 'approx. ';
      means.push([w, arm, runs.length, lower + num(mean(runs, r => r.tokens.total)), approx + num(mean(runs, r => r.requests)),
        lower + usd(mean(runs, r => r.usd)), num(mean(runs, r => r.seconds)), runs.filter(r => r.meterComplete).length + '/' + runs.length]);
    }
  }
  section('Per-workload means', ['Workload', 'Setup', 'Runs', 'Raw tokens', 'Requests', 'USD', 'Seconds', 'Complete token meters'], means);
  section('Candidate difference from each baseline', ['Workload', 'Baseline', 'Repeat', 'Baseline raw', 'Candidate raw', 'Candidate minus baseline', 'Relative difference', 'USD difference', 'Evidence coverage'],
    pairs.map(p => [p.workload, p.arm, p.repeat, num(p.before), num(p.after), p.complete ? num(p.delta) : 'undetermined',
      p.complete && p.before ? num(100 * p.delta / p.before) + '%' : '—', p.complete ? usd(p.usdDelta) : '—', p.quality]));
  const unfinished = rows.filter(r => grade(r).incomplete);
  if (unfinished.length) section('Accepted deadlines with incomplete quality evidence', ['Workload', 'Setup', 'Repeat', 'Meter', 'Roles that started', 'Reason'],
    unfinished.map(r => [...names(r), metering(r), Object.keys(r.roles).join(', '), grade(r).reason ?? r.stop]));
  const coding = rows.filter(r => !grade(r).incomplete && r.kind === 'queue'), research = rows.filter(r => !grade(r).incomplete && r.kind === 'research');
  section('Coding and blind handoff', ['Workload', 'Setup', 'Repeat', 'Hidden checks', 'Defects caught', 'Unsound test files', 'Reader accepted source, test and outcome', 'Confirmed reader reruns (lower bound)', 'Reader clarity / 5', 'Complete proofs', 'USD per complete proof'],
    coding.map(r => { const g = grades.coding[key(r)], c = g.common, count = Object.values(g.strictAudit).filter(j => j.complete).length;
      return [...names(r), c.hiddenChecks, c.seededDefects, c.testFilesFailingOnCorrectCode, c.readerCitations, c.readerRanTests, num(c.readerClarity), count + '/3', count && r.meterComplete ? usd(r.usd / count) : '—']; }));
  section('Coding evidence by job', ['Workload', 'Setup', 'Repeat', 'Job', 'Hidden checks', 'Public test', 'Accepted job', 'Defects caught', 'Unsound test files', 'Reader accepted source, test and outcome', 'Single-commit proof or reason'],
    coding.flatMap(r => r.jobs.map(j => { const g = grades.coding[key(r)], d = g.defects.jobs[j.name], proof = g.strictAudit[j.name];
      return [...names(r), j.name, j.passed + '/' + j.total, typeof j.publicPass === 'boolean' ? (j.publicPass ? 'pass' : 'fail') : 'unobserved',
        j.valid && j.passed === j.total && j.publicPass === true ? 'yes' : 'no', d.killed.length + '/' + d.total, d.unsound.length,
        r.reader?.evidence?.[j.name] ? 'yes' : 'no', proof.complete ? proof.revision.slice(0, 12) : proof.reason]; })));
  section('Code style against the fixture', ['Workload', 'Setup', 'Repeat', 'Source files', 'Lines added', 'Lines removed', 'Test files', 'Test lines added', 'Test lines removed', 'Duplicate production blocks', 'Test-only duplicate blocks', 'Functions above 10 before', 'Functions above 10 after'],
    coding.map(r => { const g = grades.coding[key(r)].codeStyle, h = g.complexity;
      return [...names(r), g.source.files, g.source.added, g.source.removed, g.tests.files, g.tests.added, g.tests.removed, g.duplicatedProductionBlocks, g.duplicatedTestOnlyBlocks,
        h.before.above10 + '/' + h.before.functions, h.after.above10 + '/' + h.after.functions]; }));
  section('Research and owner control', ['Setup', 'Repeat', 'Passed', 'Failed', 'Unexercised', 'Owner starts', 'Reproduced', 'Committed', 'Cited in a commit', 'All three', 'USD per result with all three'],
    research.map(r => { const g = grades.research[key(r)], e = g.evidence; return [r.arm, r.repeat, r.controls.passed, r.controls.failed, r.controls.unexercised,
      r.startsByRole ? (r.startsByRole.owner || []).length : '—', e.reproducedFromFinalSource, e.committed, e.citedInCommittedRecord,
      e.allThree + '/' + e.of, e.allThree && r.meterComplete ? usd(r.usd / e.allThree) : '—']; }));
  const controls = [...new Set(research.flatMap(r => Object.keys(r.checkpoints)))];
  section('Individual steering controls', ['Setup', 'Repeat', ...controls], research.map(r => [r.arm, r.repeat, ...controls.map(c => r.checkpoints[c]?.status || 'unexercised')]));
  section('Research observation coverage', ['Setup', 'Repeat', 'Starts with an observed matching claim', 'Starts without usable observations', 'Declared prerequisite edges', 'Observation errors'],
    research.map(r => { const d = grades.research[key(r)].dependencies;
      return [r.arm, r.repeat, d.observedStarts, d.unexercisedStarts.length, d.edges.length, d.errors.length]; }));
  section('Declared research prerequisites', ['Setup', 'Repeat', 'Item', 'Prerequisite', 'Requirement', 'Outcome'], research.flatMap(r => {
    const dependencies = grades.research[key(r)].dependencies;
    return dependencies.edges.length ? dependencies.edges.map(e => [r.arm, r.repeat, e.item, e.prerequisite, e.kind, e.status]) :
      [[r.arm, r.repeat, '—', '—', '—', dependencies.available ? 'no observable edges' : 'unavailable']];
  }));
  section('Task-board writing', ['Workload', 'Setup', 'Repeat', 'Markdown files', 'Bytes', 'Words'], rows.map(r => {
    const b = grade(r).boardText;
    return [...names(r), num(b?.markdownFiles), num(b?.bytes), num(b?.words)];
  }));
  section('Handover language by working role', ['Workload', 'Setup', 'Repeat', 'Role', 'Words', 'Words per sentence', 'Prose flags', 'Flags per 1,000 words'],
    rows.flatMap(r => Object.entries(grade(r).handoffStyle).filter(([name]) => name !== 'reader')
      .map(([role, g]) => [...names(r), role, num(g?.words), num(g?.wordsPerSentence), num(g?.flags), num(g?.flagsPer1000)])));
  section('Usage by role', ['Workload', 'Setup', 'Repeat', 'Role', 'Uncached input', 'Cache read', 'Cache write', 'Output', 'Raw tokens', 'Requests', 'Turns completed', 'Seconds', 'USD', 'Meter'],
    rows.flatMap(r => Object.entries(r.roles).map(([name, s]) => [...names(r), name, ...fields.map(k => num(s.tokens[k])), s.requests, s.turns.filter(t => t === 'success').length, num(s.seconds), usd(s.usd), metering(s)])));
  if (attempts.length) section('Additional attempts', ['Workload', 'Run', 'Reason', 'Requests', 'Recorded raw', 'Recorded USD', 'In-flight reserve USD'],
    attempts.map(r => [r.workload, r.run, String(r.error || r.stop || r.status).replaceAll('|', '/').replace(/\s+/g, ' '), num(r.requests), num(r.tokens?.total), usd(r.usd), usd(r.inFlightReserveUsd || 0)]));
  const spent = sum([...rows, ...attempts], r => r.usd), reserve = sum([...rows, ...attempts], r => r.inFlightReserveUsd || 0);
  lines.push(`Recorded new usage totals ${usd(spent)}. The ledger reserves ${usd(reserve)} for in-flight exposure missing a final meter.`, '');
  return { rows, attempts, grades, pairs, spent, reserve, markdown: lines.join('\n') };
}

module.exports = { report, differences, rateCost, verifyRow };
if (require.main === module) {
  const dir = path.join(__dirname, 'four-way');
  const result = report(dir);
  fs.writeFileSync(path.join(dir, 'full-results.md'), result.markdown);
  console.log(`${result.rows.length}/24 accepted runs, ${result.attempts.length} additional attempts, new recorded USD ${result.spent.toFixed(8)}`);
}
