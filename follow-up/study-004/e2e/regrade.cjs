'use strict';
// Re-grades archived Study 4 runs with the graders as fixed after the audit of 25 November 2026
// (docs/queue-audit-validation.md), beside the graders as they were: a folder holding follow-up/ and
// harness/ from an earlier commit (git archive b29ad52 follow-up harness | tar -x -C <folder>). Lists
// every check whose result or count changed, and the auditability measure before and after.
//   node regrade.cjs <earlier graders folder> <run folder>...
const path = require('node:path');
const NOW = require('./grade4.cjs');
const base = key => key.replace(/\s*\(.*\)\s*$/, '');

function regrade(earlierRoot, dirs) {
  const WAS = require(path.join(path.resolve(earlierRoot), 'follow-up', 'study-004', 'e2e', 'grade4.cjs'));
  return dirs.map(dir => {
    const grade = g => { try { return g.grade4(path.resolve(dir)); } catch (e) { return { error: e.message }; } };
    const was = grade(WAS), now = grade(NOW), run = path.basename(dir);
    if (was.error || now.error) return { run, error: { was: was.error || null, now: now.error || null } };
    const label = (g, k) => Object.keys(g.checks).find(x => base(x) === k);
    const result = (g, k) => (label(g, k) ? { label: label(g, k), pass: g.checks[label(g, k)] } : null);
    const keys = [...new Set([...Object.keys(was.checks), ...Object.keys(now.checks)].map(base))];
    const changed = keys.map(k => ({ check: k, was: result(was, k), now: result(now, k) })).filter(c => JSON.stringify(c.was) !== JSON.stringify(c.now));
    const audit = g => ({ score: g.quality.auditability.score, fullyAuditable: g.quality.auditability.fullyAuditable, items: g.quality.auditability.items });
    return {
      run, arm: now.arm, passed: { was: was.passed + ' of ' + was.of, now: now.passed + ' of ' + now.of }, changed,
      auditability: { was: audit(was), now: audit(now), withoutResults: now.quality.auditability.withoutResults, incomplete: now.quality.auditability.incomplete, byPart: now.quality.auditability.byPart },
      answers: now.answers.map(a => ({ answered: a.answered, duplicateRan: a.duplicateRan })),
    };
  });
}

if (require.main === module) console.log(JSON.stringify(regrade(process.argv[2], process.argv.slice(3)), null, 2));
module.exports = { regrade };
