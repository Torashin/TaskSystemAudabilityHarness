'use strict';
// Study 4: regrades every finished run in a runs folder; one line per run, then each arm's runs side by
// side with their mean. Cost is raw tokens (input + cache read + cache write + output, unweighted) for
// the lane, its subagents and the research session. --out writes the rows as JSON.
//   node summarise4.cjs <runs folder> [--out results.json]
const fs = require('node:fs');
const path = require('node:path');
const { grade4 } = require('./grade4.cjs');

const [runs, flag, outFile] = process.argv.slice(2);
const rows = fs.readdirSync(runs).filter(d => fs.existsSync(path.join(runs, d, 'run.json'))).sort().map(d => {
  const g = grade4(path.join(runs, d));
  return { run: d, arm: g.arm, passed: g.passed, of: g.of, failed: Object.keys(g.checks).filter(k => !g.checks[k]), nudges: g.nudges, ...g.cost, ...g.stops, proposals: g.proposals };
});
const m = n => (n === null || n === undefined ? '-' : (n / 1e6).toFixed(2) + 'M');
for (const r of rows) {
  console.log(r.run + '  ' + r.passed + '/' + r.of + '  raw ' + m(r.raw.total) + ' (lane ' + m(r.laneRaw) + ', research ' + m(r.researchRaw) + '; input ' + m(r.raw.input) + ', cache read ' + m(r.raw.cacheRead)
    + ', cache write ' + m(r.raw.cacheWrite) + ', output ' + m(r.raw.output) + ')  ' + r.minutes + ' min  context ' + Math.round(r.mainMedian / 1000) + 'k/' + Math.round(r.mainMax / 1000) + 'k  compactions ' + r.compactions
    + '  stop refusals: goal ' + r.goalRefusals + ', gate ' + r.gateRefusals + '  nudges ' + r.nudges + '  failed: ' + (r.failed.join('; ') || '-'));
}
const byArm = {};
for (const r of rows) (byArm[r.arm] ||= []).push(r);
const mean = (list, get) => list.reduce((s, r) => s + (get(r) || 0), 0) / list.length;
console.log('\nper arm (each run, then the mean):');
for (const [arm, list] of Object.entries(byArm)) {
  console.log(arm + ': checks ' + list.map(r => r.passed + '/' + r.of).join(', ') + ' (mean ' + mean(list, r => r.passed).toFixed(1) + '); raw ' + list.map(r => m(r.raw.total)).join(', ') + ' (mean ' + m(mean(list, r => r.raw.total))
    + '); minutes ' + list.map(r => r.minutes).join(', ') + '; nudges ' + list.map(r => r.nudges).join(', '));
}
if (flag === '--out') fs.writeFileSync(outFile, JSON.stringify(rows, null, 2) + '\n');
