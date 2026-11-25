'use strict';
// Study 4: regrades every finished run in a runs folder; one line per run, then the mean per arm.
// --out writes the rows as JSON.
//   node summarise4.cjs <runs folder> [--out results.json]
const fs = require('node:fs');
const path = require('node:path');
const { grade4 } = require('./grade4.cjs');

const [runs, flag, outFile] = process.argv.slice(2);
const rows = fs.readdirSync(runs).filter(d => fs.existsSync(path.join(runs, d, 'run.json'))).sort().map(d => {
  const g = grade4(path.join(runs, d));
  return { run: d, arm: g.arm, passed: g.passed, of: g.of, failed: Object.keys(g.checks).filter(k => !g.checks[k]), nudges: g.nudges, ...g.cost, ...g.stops, proposals: g.proposals };
});
const k = n => (n === null || n === undefined ? '-' : Math.round(n / 1000) + 'k');
for (const r of rows) {
  console.log(r.run + '  ' + r.passed + '/' + r.of + '  total ' + k(r.totalPriced) + ' (queue ' + k(r.priced) + ', research ' + k(r.researchPriced) + ')  $' + (r.totalUsd ?? 0).toFixed(2)
    + '  ' + r.minutes + ' min  ctx ' + k(r.mainMedian) + '/' + k(r.mainMax) + '  compactions ' + r.compactions + '  goal refusals ' + r.goalRefusals + ', gate ' + r.gateRefusals + '  nudges ' + r.nudges + '  failed: ' + (r.failed.join('; ') || '-'));
}
const byArm = {};
for (const r of rows) (byArm[r.arm] ||= []).push(r);
const mean = (list, key) => list.reduce((s, r) => s + (r[key] || 0), 0) / list.length;
console.log('\nper arm:');
for (const [arm, list] of Object.entries(byArm)) {
  console.log(arm + ': ' + list.length + ' runs; all checks in ' + list.filter(r => r.passed === r.of).length + '; checks ' + mean(list, 'passed').toFixed(1) + '/' + list[0].of
    + '; total priced ' + k(mean(list, 'totalPriced')) + '; $' + mean(list, 'totalUsd').toFixed(2) + '; minutes ' + mean(list, 'minutes').toFixed(0)
    + '; main context ' + k(mean(list, 'mainMedian')) + '/' + k(mean(list, 'mainMax')) + '; compactions ' + mean(list, 'compactions').toFixed(1) + '; nudges ' + list.reduce((s, r) => s + r.nudges, 0));
}
if (flag === '--out') fs.writeFileSync(outFile, JSON.stringify(rows, null, 2) + '\n');
