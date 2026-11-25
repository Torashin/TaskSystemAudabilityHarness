'use strict';
// Study 3b: regrades every finished run in one or more runs folders and prints one row per run and
// the mean per group (arm, model, heavy or not, compaction window, harness copy). --out writes the rows.
//   node summarise2.cjs <runs folder> [<runs folder> ...] [--out results.json]
const fs = require('node:fs');
const path = require('node:path');
const { grade2 } = require('./grade2.cjs');

const argv = process.argv.slice(2), at = argv.indexOf('--out');
const folders = at >= 0 ? argv.slice(0, at) : argv, outFile = at >= 0 ? argv[at + 1] : null;
const rows = folders.flatMap(runs => fs.readdirSync(runs).filter(d => fs.existsSync(path.join(runs, d, 'run.json'))).sort().map(d => {
  const meta = JSON.parse(fs.readFileSync(path.join(runs, d, 'meta.json'), 'utf8'));
  const g = grade2(path.join(runs, d));
  return { run: path.basename(runs) + '/' + d, group: [meta.arm, meta.model, meta.heavy ? 'heavy' : 'light', 'window ' + meta.window, path.basename(meta.harness)].join(' '),
    passed: g.passed, of: g.of, failed: Object.keys(g.checks).filter(k => !g.checks[k]), ...g.cost, nudges: g.nudges, latency: g.latency };
}));
for (const r of rows) console.log([r.run, r.passed + '/' + r.of, 'priced ' + r.priced, 'min ' + r.minutes, 'main steps ' + r.mainSteps, 'ctx ' + r.mainMedian + '/' + r.mainMax, 'compactions ' + r.compactions, 'subagents ' + r.subagents, r.failed.join('; ') || '-'].join('  '));
const groups = {};
for (const r of rows) (groups[r.group] ||= []).push(r);
const mean = (list, key) => Math.round(list.reduce((s, r) => s + (r[key] || 0), 0) / list.length);
console.log('\nper group:');
for (const [key, list] of Object.entries(groups)) {
  console.log(key + ': ' + list.length + ' runs; all checks in ' + list.filter(r => r.passed === r.of).length + '; checks mean ' + (list.reduce((s, r) => s + r.passed, 0) / list.length).toFixed(1) + '/' + list[0].of
    + '; priced ' + mean(list, 'priced') + '; minutes ' + mean(list, 'minutes') + '; main context median ' + mean(list, 'mainMedian') + ', max ' + mean(list, 'mainMax') + '; compactions ' + (list.reduce((s, r) => s + (r.compactions || 0), 0) / list.length).toFixed(1) + '; nudges ' + list.reduce((s, r) => s + r.nudges, 0));
}
if (outFile) fs.writeFileSync(outFile, JSON.stringify(rows, null, 2) + '\n');
