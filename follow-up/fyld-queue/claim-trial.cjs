'use strict';
const fs = require('node:fs');
const path = require('node:path');
const { execFileSync } = require('node:child_process');
const { budget, dispatchBudget, one, runtime } = require('./benchmark.cjs');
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
function reservedCharge(receipt) {
  return receipt.rows.reduce((total, r) => total + (r.rawTokens != null && Number.isFinite(r.cliUsd) ? r.cliUsd : Math.max(receipt.budget.usd, r.cliUsd || 0)), 0);
}
async function main([mode, pin, root, rep]) {
  if (!/^[a-f0-9]{40}$/.test(pin || '')) throw new Error('Supply a full candidate Git commit');
  const ctx = runtime(), project = path.resolve(__dirname, '../..');
  const dispatch = mode === '--dispatch' || mode === '--dispatch-inside';
  if (mode === '--inside' || mode === '--dispatch-inside') {
    const i = Number(rep), label = dispatch && i === 1 ? 'stock' : 'revised';
    const row = await one(root, label, i, pin, dispatch);
    row.inputBoundReceipt = captured(path.join(root, 'r' + i + '-' + label, 'repo'), row.grade);
    save(path.join(root, 'trial-' + i + '.json'), row);
    return;
  }
  if (mode !== '--run' && !dispatch) throw new Error('Use --run or --dispatch with a candidate commit');
  const study = path.join(project, 'private/claude-day-benchmark/follow-up/study-009');
  require(path.join(study, 'four-runner.cjs')).validateNativeCopy(ctx.stage, base.nativeManifest);
  const native = require(path.join(ctx.e2e, 'profile.cjs'));
  const cap = dispatch ? dispatchBudget : budget;
  const reserve = reservedCharge(base) + (dispatch ? reservedCharge(require('./claim-hint.json')) : 0) + 2 * cap.usd;
  if (reserve > 2) throw new Error('Combined charge and reservation exceed $2');
  const dir = fs.mkdtempSync(path.join(native.ROOT, dispatch ? 'fyld-dispatch-' : 'fyld-claim-'));
  const file = path.join(dir, dispatch ? 'worker-brief.json' : 'claim-hint.json');
  const result = { root: dir, pin, baseline: base.candidate, maximumCombinedCharge: reserve, budget: cap, rows: [] };
  for (const i of [1, 2]) {
    execFileSync(ctx.tools.launcher, ['headless', '', '', project, process.execPath, __filename, dispatch ? '--dispatch-inside' : '--inside', pin, dir, String(i)],
      { stdio: 'inherit', windowsHide: true });
    const row = JSON.parse(fs.readFileSync(path.join(dir, 'trial-' + i + '.json'), 'utf8'));
    result.rows.push(row);
    if (!dispatch) result.keep = keep(result.rows);
    save(file, result);
    console.log('Trial', i, 'verified committed receipt', row.inputBoundReceipt, 'meter complete', row.meterComplete);
    if (row.serviceStop || !row.startupValid) break;
  }
  if (dispatch && result.rows.length === 2 && result.rows[0].promptSha256 !== result.rows[1].promptSha256)
    throw new Error('Worker prompts differed');
  console.log('Receipt ' + file);
}
if (require.main === module) main(process.argv.slice(2)).catch(e => { console.error(e.message); process.exitCode = 1; });
module.exports = { captured, keep, reservedCharge };
