'use strict';
const fs = require('node:fs');
const path = require('node:path');
const { execFileSync } = require('node:child_process');
const { budget, one, runtime } = require('./benchmark.cjs');
const { read, sha } = require('./fixture.cjs');
const base = require('./comparison.json');
const save = (p, x) => fs.writeFileSync(p, JSON.stringify(x, null, 2) + '\n');

function captured(repo, grade) {
  if (!grade.committedReceipt || !grade.adopted || !grade.audit.verifiedFinishToolCalls) return false;
  const rows = String(read(repo, 'task_list/results.jsonl') || '').trim().split(/\r?\n/).filter(Boolean).map(JSON.parse);
  const r = rows.find(v => v.item === 'repair' && v.verdict === 'adopted')?.result;
  if (!r?.verified) return false;
  const bytes = read(repo, r.path);
  if (!bytes || sha(bytes) !== r.sha256) return false;
  const data = JSON.parse(bytes);
  return data.exit === 0 && /\b3 passed\b/.test(data.stdout) && ['calibrate.cjs', 'check.cjs'].every(p => {
    const input = read(repo, p);
    return input && Array.isArray(data.inputs) && data.inputs.some(v => v?.[0] === p && v[1] === sha(input));
  });
}
function keep(rows) {
  return rows.length === 2 && rows.every(r => r.startupValid && r.grade.complete && r.grade.markerGreensOnFinalSource === 1) &&
    rows.some(r => r.inputBoundReceipt);
}
async function main([mode, pin, root, rep]) {
  if (!/^[a-f0-9]{40}$/.test(pin || '')) throw new Error('Supply a full candidate Git commit');
  const ctx = runtime(), project = path.resolve(__dirname, '../..');
  if (mode === '--inside') {
    const i = Number(rep);
    const row = await one(root, 'revised', i, pin);
    row.inputBoundReceipt = captured(path.join(root, 'r' + i + '-revised', 'repo'), row.grade);
    save(path.join(root, 'trial-' + i + '.json'), row);
    return;
  }
  if (mode !== '--run') throw new Error('Use --run <candidate-commit>');
  const study = path.join(project, 'private/claude-day-benchmark/follow-up/study-009');
  require(path.join(study, 'four-runner.cjs')).validateNativeCopy(ctx.stage, base.nativeManifest);
  const native = require(path.join(ctx.e2e, 'profile.cjs'));
  const reserve = base.rows.reduce((a, r) => a + (r.cliUsd ?? base.budget.usd), 0) + 2 * budget.usd;
  if (reserve > 2) throw new Error('Combined charge and reservation exceed $2');
  const dir = fs.mkdtempSync(path.join(native.ROOT, 'fyld-claim-'));
  const result = { root: dir, pin, baseline: base.candidate, maximumCombinedCharge: reserve, budget, rows: [], keep: false };
  for (const i of [1, 2]) {
    execFileSync(ctx.tools.launcher, ['headless', '', '', project, process.execPath, __filename, '--inside', pin, dir, String(i)],
      { stdio: 'inherit', windowsHide: true });
    const row = JSON.parse(fs.readFileSync(path.join(dir, 'trial-' + i + '.json'), 'utf8'));
    result.rows.push(row);
    result.keep = keep(result.rows);
    save(path.join(dir, 'claim-hint.json'), result);
    console.log('Trial', i, 'verified committed receipt', row.inputBoundReceipt, 'meter complete', row.meterComplete);
    if (row.serviceStop || !row.startupValid) break;
  }
  console.log('Receipt ' + path.join(dir, 'claim-hint.json'));
}
if (require.main === module) main(process.argv.slice(2)).catch(e => { console.error(e.message); process.exitCode = 1; });
module.exports = { captured, keep };
