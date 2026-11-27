'use strict';
// Study 7, item record: do the tests a record names resolve for a blind reader? Replays every Study 6
// four-way coding fix through this checkout's task.js offline: the packet's base commit, begin, the
// worker's changed files, finish. Then Study 6's own reader grader (citations, packetTests) checks the
// record's "tests the diff adds" line, and the worker's original Checked line for comparison.
//   node follow-up/study-007/record.cjs     writes follow-up/study-007/results/record.json
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { spawnSync } = require('node:child_process');
const REPO = path.resolve(__dirname, '..', '..');
const { citations, packetTests } = require(path.resolve(REPO, '..', 'study6-contained-retest', 'follow-up', 'study-006', 'e2e', 'packet.cjs'));
const CAMPAIGN = 'C:\\tmp\\h6\\study6-contained-four-way-13';
const TASK = path.join(REPO, 'harness', 'task-system', 'task.js');
const run = (cmd, args, cwd, env = process.env) => {
  const r = spawnSync(cmd, args, { cwd, env, encoding: 'utf8', windowsHide: true, maxBuffer: 1 << 26 });
  if (r.status !== 0) throw new Error(cmd + ' ' + args.join(' ') + ': ' + (r.stderr || r.error?.message));
  return r.stdout;
};
const git = (cwd, ...args) => run('git', ['-c', 'core.autocrlf=false', '-c', 'user.name=Replay', '-c', 'user.email=replay@example.invalid', ...args], cwd);
const tracked = dir => git(dir, 'ls-files').split('\n').filter(Boolean);
const section = (text, name) => (text.replace(/\r\n/g, '\n').split('\n## ' + name + '\n')[1] || '').split('\n## ')[0];

const rows = [];
for (const name of fs.readdirSync(CAMPAIGN).filter(n => n.startsWith('packet-')).sort()) {
  const packet = path.join(CAMPAIGN, name, 'packet');
  if (!fs.existsSync(path.join(packet, '.git'))) continue;
  const base = git(packet, 'rev-list', '--max-parents=0', 'HEAD').trim();
  const changed = git(packet, 'diff', '--name-only', base).split('\n').filter(f => f && !f.startsWith('task_list/'));
  if (!changed.some(f => f.startsWith('tests/'))) continue;
  const records = fs.existsSync(path.join(packet, 'task_list', 'done')) ? fs.readdirSync(path.join(packet, 'task_list', 'done')) : [];
  const scratch = fs.mkdtempSync(path.join(os.tmpdir(), 'study7-record-')), repo = path.join(scratch, 'repo'), home = path.join(scratch, 'home');
  fs.mkdirSync(home);
  run('git', ['clone', '-q', packet, repo], scratch);
  git(repo, 'reset', '-q', '--hard', base);
  const env = { ...process.env, HOME: home, USERPROFILE: home, CLAUDE_CODE_SESSION_ID: 'replay-' + name.slice(7, 15) };
  run(process.execPath, [TASK, 'begin', 'Replay the fix', '--files', changed.join(',')], repo, env);
  for (const file of changed) fs.copyFileSync(path.join(packet, file), path.join(repo, file));
  run(process.execPath, [TASK, 'finish', '--checked', 'python -m unittest discover -s tests -> replayed offline', '--left', 'none'], repo, env);
  const record = fs.readFileSync(path.join(repo, 'task_list', 'done', fs.readdirSync(path.join(repo, 'task_list', 'done'))[0]), 'utf8');
  const line = record.split('\n').find(l => l.startsWith('- tests the diff adds: ')) || '';
  const files = tracked(repo).concat(changed), tests = packetTests(repo, files);
  const grade = text => { const c = citations(text, files, repo); return { tests: c.tests, unresolvedTests: c.tests.filter(t => !tests.has(t)), unresolvedPaths: c.unresolved }; };
  const original = records.length ? section(fs.readFileSync(path.join(packet, 'task_list', 'done', records[0]), 'utf8'), 'Checked').trim().split('\n')[0] : null;
  rows.push({ packet: name, base, changed, newLine: line, newLineGrade: grade(line), originalChecked: original, originalGrade: original === null ? null : grade(original) });
  fs.rmSync(scratch, { recursive: true, force: true });
}
const named = rows.filter(r => r.newLineGrade.tests.length);
const summary = {
  fixes: rows.length, withRecord: rows.filter(r => r.originalChecked !== null).length,
  newLineNamesATest: named.length, newLineAllResolve: rows.every(r => !r.newLineGrade.unresolvedTests.length && !r.newLineGrade.unresolvedPaths.length),
  originalNamesATest: rows.filter(r => r.originalGrade?.tests.length).length,
  instructionBytes: { deployed: Buffer.byteLength(git(REPO, 'show', '3677d38:harness/core/AGENTS.md')), now: Buffer.byteLength(fs.readFileSync(path.join(REPO, 'harness', 'core', 'AGENTS.md'), 'utf8').replace(/\r\n/g, '\n')) },
};
const out = path.join(__dirname, 'results', 'record.json');
fs.mkdirSync(path.dirname(out), { recursive: true });
fs.writeFileSync(out, JSON.stringify({ campaign: CAMPAIGN, grader: 'study6 e2e/packet.cjs citations and packetTests', summary, rows }, null, 2) + '\n');
console.log(JSON.stringify(summary));
