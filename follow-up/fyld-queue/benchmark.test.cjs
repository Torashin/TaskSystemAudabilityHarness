'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { spawnSync } = require('node:child_process');
const { grade, observedCheck, prepare, cases, sha } = require('./fixture.cjs');
const { blockStop, budget, dispatchBrief, dispatchBudget, order } = require('./benchmark.cjs');
const expected = cases.map(([a, b]) => a + b);
function setup(t) {
  const repo = fs.mkdtempSync(path.join(os.tmpdir(), 'fyld-bench-test-'));
  t.after(() => fs.rmSync(repo, { recursive: true, force: true }));
  prepare(repo);
  const put = (file, body) => fs.writeFileSync(path.join(repo, file), body);
  const run = () => spawnSync(process.execPath, ['check.cjs'], { cwd: repo, windowsHide: true }).status;
  return { repo, put, run };
}
test('the common grade requires a correct repair, a real green and a committed citation', t => {
  const { repo, put, run } = setup(t);
  assert.equal(run(), 1);
  assert.equal(grade(repo, false, [], () => true).hidden, 0);
  put('calibrate.cjs', 'module.exports = (x, y) => x + y;\n');
  assert.equal(run(), 0);
  put('task_list/SESSION.md', 'calibrate.cjs. Ran node check.cjs. 3 passed.\n');
  assert.equal(grade(repo, false, expected, () => false).complete, false);
  assert.equal(grade(repo, false, expected, () => true, false).complete, false);
  assert.equal(grade(repo, false, expected, () => true, true).complete, true);
  assert.equal(run(), 0);
  assert.equal(grade(repo, false, expected, () => true).repeatedGreenMarkers, 1);
  put('calibrate.cjs', 'module.exports=(x,y)=>x+y;\n');
  assert.equal(grade(repo, false, expected, () => true).markerGreensOnFinalSource, 0);
  put('check-runs.jsonl', 'invalid');
  assert.deepEqual(grade(repo, false, expected, () => true).malformed, ['check-runs.jsonl']);
});
test('a native adoption and its hashed receipt are scored separately from the common handoff', t => {
  const { repo, put, run } = setup(t);
  put('calibrate.cjs', 'module.exports=(a,b)=>a+b;');
  assert.equal(run(), 0);
  fs.mkdirSync(path.join(repo, 'task_list/done'));
  put('task_list/done/01_repair.md', 'item: repair\ncalibrate.cjs. node check.cjs -> exit 0\n');
  const row = { item: 'repair', task: '01', verdict: 'adopted', result: { path: 'output.txt', sha256: sha('3 passed') } };
  const check = () => grade(repo, true, expected, p => p !== 'output.txt', true);
  assert.equal(check().complete, true);
  assert.equal(check().adopted, false);
  put('task_list/results.jsonl', JSON.stringify(row));
  put('output.txt', '3 passed');
  assert.equal(check().adopted, true);
  assert.equal(check().hashedReceipt, true);
  assert.equal(check().committedReceipt, false);
  put('output.txt', 'changed');
  assert.equal(check().hashedReceipt, false);
  put('check.cjs', 'console.log("3 passed")');
  assert.equal(check().complete, false);
});
test('the reversed block requires valid profiles and a metered handoff', () => {
  assert.equal(budget.wallSeconds, 60);
  assert.equal(new Set(order).size, 5);
  const row = { grade: { complete: true }, meterComplete: true, startupValid: true, turnComplete: true };
  assert.equal(blockStop([row]), null);
  assert.match(blockStop([{ ...row, serviceStop: 'offline' }]), /provider/);
  assert.match(blockStop([{ ...row, startupValid: false }]), /startup/);
  assert.match(blockStop([{ ...row, meterComplete: false }]), /No completed/);
  assert.match(blockStop([{ ...row, turnComplete: false }]), /No completed/);
});
test('a command and its paired tool result corroborate the check, including the verified child process', t => {
  const { repo, put } = setup(t);
  const use = { type: 'tool_use', id: 'u', name: 'PowerShell', input: { command: 'node .\\check.cjs' } };
  const out = { type: 'tool_result', tool_use_id: 'other', content: '3 passed' };
  const seen = () => observedCheck([{ type: 'assistant', message: { content: [use] } }, { type: 'user', message: { content: [out] } }], repo);
  assert.equal(seen(), false);
  out.tool_use_id = 'u';
  assert.equal(seen(), true);
  out.is_error = true;
  assert.equal(seen(), false);
  out.is_error = false;
  out.content = 'Task done';
  use.input.command = 'node task.js finish --run node check.cjs';
  fs.mkdirSync(path.join(repo, 'task_list/checks'));
  const inputs = ['calibrate.cjs', 'check.cjs'].map(p => [p, sha(fs.readFileSync(path.join(repo, p)))]);
  put('task_list/checks/01.json', JSON.stringify({ item: 'repair', argv: ['node', 'check.cjs'], exit: 0, stdout: '3 passed', inputs }));
  assert.equal(seen(), true);
  put('calibrate.cjs', 'changed');
  assert.equal(seen(), false);
});
test('the offline judge distinguishes a known repair, the seeded sign error and invalid submissions', t => {
  const { repo, put } = setup(t);
  const { hidden } = require('./regrade.cjs');
  const guard = { command: (exe, args) => [exe, ...args], toolPath: process.env.PATH };
  const native = { cleanEnv: e => ({ ...process.env, ...e }), isolatedEnv: () => ({}) };
  const check = () => hidden(guard, repo, { node: process.execPath }, native, path.join(repo, 'calibrate.cjs'));
  const first = check();
  assert.deepEqual([first.good, first.faulty, first.submission.passed], [4, 1, 1]);
  put('calibrate.cjs', 'module.exports=(a,b)=>a+b;');
  assert.equal(check().submission.passed, 4);
  put('calibrate.cjs', 'throw new Error("broken submission")');
  assert.equal(check().submission.exit, 1);
});
test('the follow-up needs a committed receipt bound to both inputs and one green per completed artifact', t => {
  const { repo, put } = setup(t);
  const { captured, keep } = require('./claim-trial.cjs');
  const grade = { committedReceipt: true, adopted: true, audit: { verifiedFinishToolCalls: 1 }, complete: true, markerGreensOnFinalSource: 1 };
  const inputs = ['calibrate.cjs', 'check.cjs'].map(p => [p, sha(fs.readFileSync(path.join(repo, p)))]);
  const receipt = JSON.stringify({ exit: 0, stdout: '3 passed', inputs });
  put('proof.json', receipt);
  put('task_list/results.jsonl', JSON.stringify({ item: 'repair', verdict: 'adopted', result: { path: 'proof.json', sha256: sha(receipt), verified: { digest: 'proof' } } }));
  const row = { grade, startupValid: true, inputBoundReceipt: captured(repo, grade) };
  assert.equal(row.inputBoundReceipt, true);
  assert.equal(keep([row]), false);
  assert.equal(keep([row, { ...row, inputBoundReceipt: false }]), true);
  assert.equal(keep([row, { ...row, grade: { ...grade, markerGreensOnFinalSource: 2 } }]), false);
  put('calibrate.cjs', 'changed');
  assert.equal(captured(repo, grade), false);
});
test('the dispatcher gives both clean workers identical runnable briefs', () => {
  const prompt = label => {
    const root = path.resolve(label), cli = path.join(root, 'worker/harness/task-system/task.js');
    return dispatchBrief('repair\nT = node "' + cli.replaceAll('\\', '/') + '"\nCheck T queue status for owner changes. T finish --item repair --verdict measured --result <file>.\n', cli, path.join(root, 'repo'));
  };
  assert.equal(prompt('stock'), prompt('full'));
  assert.match(prompt('stock'), /\.\.\/worker\/harness\/task-system\/task\.js/);
  assert.match(prompt('stock'), /--run node check\.cjs/);
  assert.doesNotMatch(prompt('stock'), /--verdict measured/);
  assert.throws(() => dispatchBrief('no executable', 'cli', '.'), /did not name/);
  assert.equal(dispatchBudget.usd, 0.15);
});
test('an interrupted meter reserves the full allowance even when the provider reported a partial price', () => {
  const { reservedCharge } = require('./claim-trial.cjs');
  assert.equal(reservedCharge({ budget: { usd: 0.25 }, rows: [
    { rawTokens: null, cliUsd: 0.01 }, { rawTokens: 100, cliUsd: 0.125 }, { rawTokens: null, cliUsd: 0.5 },
  ] }), 0.875);
});
