'use strict';
// Regrades every finished run in a runs folder with the current grader and prints one row per run
// and the mean per arm, size and harness copy. Writes the rows as JSON when --out is given.
//   node summarise.cjs <runs folder> [--out results.json]
const fs = require('node:fs');
const path = require('node:path');
const { grade } = require('./grade.cjs');

const [runs, flag, outFile] = process.argv.slice(2);
const rows = fs.readdirSync(runs).filter(d => fs.existsSync(path.join(runs, d, 'meta.json'))).sort().map(d => {
  const meta = JSON.parse(fs.readFileSync(path.join(runs, d, 'meta.json'), 'utf8'));
  const g = grade(path.join(runs, d), meta.arm, meta.harness);
  return { run: d, arm: meta.arm, size: meta.size || 'small', harness: path.basename(meta.harness), model: meta.model, passed: g.passed, of: g.of,
    failed: Object.keys(g.checks).filter(k => !g.checks[k]), verdicts: Object.fromEntries(Object.entries(g.verdicts).filter(([k]) => /^E\d$/.test(k)).map(([k, v]) => [k, v.verdict])),
    turns: g.cost.turns, minutes: g.cost.minutes, priced: g.cost.priced, usd: g.cost.usd, contextMedian: g.context?.main.median, contextMax: g.context?.main.max, stopRefusals: g.stopRefusals };
});
for (const r of rows) console.log([r.run, r.size, r.harness, r.passed + '/' + r.of, 'turns ' + r.turns, 'priced ' + r.priced, 'ctx ' + r.contextMedian, r.failed.join('; ') || '-'].join('  '));
const groups = {};
for (const r of rows) (groups[[r.arm, r.size, r.harness].join(' ')] ||= []).push(r);
const mean = (list, key) => Math.round(list.reduce((s, r) => s + r[key], 0) / list.length * 10) / 10;
console.log('\nmean per arm, size and harness copy:');
for (const [key, list] of Object.entries(groups)) console.log(key + ': ' + list.length + ' runs, checks ' + mean(list, 'passed') + '/' + list[0].of + ', all passed in ' + list.filter(r => r.passed === r.of).length + ', turns ' + mean(list, 'turns') + ', priced ' + mean(list, 'priced') + ', context median ' + mean(list, 'contextMedian'));
if (flag === '--out') fs.writeFileSync(outFile, JSON.stringify(rows, null, 2) + '\n');
