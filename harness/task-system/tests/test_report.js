'use strict';
// task.js report (report.js): numbers read from finished records, the journal and the hook log.
// Run: node --test task-system/tests/test_report.js
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const ROOT = path.resolve(__dirname, '..', '..');
const { taskFrom, gates } = require(path.join(ROOT, 'task-system', 'report.js'));
const { snapshot, structureLine } = require(path.join(ROOT, 'checks', 'structure.cjs'));

const record = checked => '---\nid: "01"\ntitle: T\nstatus: done\n---\n# T\n\n## Goal\n\ng\n\n## Checked\n\n' + checked.join('\n') + '\n\n## Left over\n\nNone.\n';
const STRUCTURE = '- ' + structureLine(snapshot([{ path: 'a.js', text: 'x\n' }]), snapshot([{ path: 'a.js', text: 'x\n' }, { path: 'b.js', text: 'y\nz\n' }]), 'begin');
const NEW = record(['- `npm test -> 3 passed`',
  '- cost: 12 min from begin to finish; Claude tokens priced as 748 input tokens (input ×1: 14; cache write ×1.25: 100, ×2: 200; cache read ×0.1: 1,040; output ×5: 21); 1 session',
  '- new duplicate blocks: 0', STRUCTURE]);
const OLD = record(['- `npm test -> ok`', '- cost: 5 min from begin to finish; Claude tokens 2,665,026 (fresh input 23,201, cache read 2,627,130, output 14,695; 1 session)', '- new duplicate blocks: 2']);

test('a record gives its minutes, priced tokens, duplicate blocks and structure; an older record has no price', t => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'report-record-'));
  t.after(() => fs.rmSync(dir, { recursive: true, force: true }));
  fs.writeFileSync(path.join(dir, 'new.md'), NEW);
  fs.writeFileSync(path.join(dir, 'old.md'), OLD);
  const fresh = taskFrom(path.join(dir, 'new.md'), '2026-11-01');
  assert.deepEqual({ minutes: fresh.minutes, priced: fresh.priced, duplicates: fresh.duplicates }, { minutes: 12, priced: 748, duplicates: 0 });
  assert.deepEqual(fresh.structure.codeFiles, { before: 1, after: 2 });
  fs.writeFileSync(path.join(dir, 'no-baseline.md'), NEW.replace('repo structure, begin → now', 'repo structure, last commit → now'));
  assert.deepEqual(taskFrom(path.join(dir, 'no-baseline.md'), '2026-11-01').structure.codeFiles, { before: 1, after: 2 }, 'a record compared with the last commit');
  const old = taskFrom(path.join(dir, 'old.md'), '2026-11-02');
  assert.deepEqual({ minutes: old.minutes, priced: old.priced, duplicates: old.duplicates, structure: old.structure }, { minutes: 5, priced: null, duplicates: 2, structure: null });
});

test('gates: refusals of this repository only, the sessions that then began a task, reminders, and hook text size', () => {
  const root = path.join(os.tmpdir(), 'report-repo'), at = minutes => new Date(Date.UTC(2026, 10, 1, 9, minutes));
  const entries = [{ time: at(10), verb: 'begin', id: '01', rest: 'open/01_t.md session S1' }];
  const refusal = (minutes, session, hook, extra = {}) => JSON.stringify({ time: at(minutes).toISOString(), session, blocked: true, hooks: [{ id: hook, status: 2 }], ...extra });
  const lines = [
    refusal(1, 'S1', 'task-gate', { cwd: root }),
    refusal(2, 'S1', 'task-gate', { cwd: path.join(root, 'src') }),
    refusal(2, 'S9', 'task-gate', { cwd: path.join(os.tmpdir(), 'elsewhere') }),  // another repository
    refusal(3, 'S1', 'file-size-gate'),                                            // no folder: S1 began a task here
    refusal(3, 'S7', 'file-size-gate'),                                            // no folder, unknown session
    refusal(4, 'S2', 'lean-stop-gate', { cwd: root }),
    JSON.stringify({ time: at(5).toISOString(), session: 'S2', cwd: root, blocked: false, gaveUp: true, hooks: [{ id: 'lean-stop-gate', status: 2 }] }),
    JSON.stringify({ time: at(6).toISOString(), session: 'S2', cwd: root, blocked: false, hooks: [], contextChars: 150 }),
    JSON.stringify({ time: at(7).toISOString(), session: 'S1', cwd: root, blocked: false, hooks: [], contextChars: 50 }),
    refusal(-600, 'S1', 'task-gate', { cwd: root }),                               // before the period
    'not json', '',
  ];
  const g = gates(root, entries, at(0), lines);
  assert.deepEqual(g.taskGate, { refusals: 2, sessions: 1, sessionsThatBeganATask: 1 });
  assert.deepEqual(g.sizeGate, { refusals: 1, sessions: 1 });
  assert.deepEqual(g.stopReminder, { shown: 1, endedWithTaskOpen: 1 });
  assert.deepEqual({ characters: g.hookMessages.characters, sessions: g.hookMessages.sessions }, { characters: 200, sessions: 2 });
});

test('task.js report: finished tasks, finish refusals and structure for the repository it runs in', t => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'report-cli-'));
  t.after(() => fs.rmSync(dir, { recursive: true, force: true }));
  const repo = path.join(dir, 'repo'), home = path.join(dir, 'home');
  fs.mkdirSync(path.join(repo, 'task_list', 'done'), { recursive: true });
  fs.mkdirSync(home);
  fs.writeFileSync(path.join(repo, 'a.py'), 'import b\n');
  fs.writeFileSync(path.join(repo, 'b.py'), 'x = 1\n');
  fs.writeFileSync(path.join(repo, 'task_list', 'done', '01_new.md'), NEW);
  fs.writeFileSync(path.join(repo, 'task_list', 'done', '02_old.md'), OLD);
  fs.writeFileSync(path.join(repo, 'task_list', '.journal.log'), [
    '2026-11-01 09:00:00 begin 01 open/01_new.md session S1',
    '2026-11-01 09:12:00 finish-refused 01 1 new duplicate block(s), e.g. a.py: "x" | big.py is 900 lines (limit 800)',
    '2026-11-01 09:13:00 finish 01 done/01_new.md',
    '2026-11-02 10:05:00 finish 02 done/02_old.md',
  ].join('\n') + '\n');
  const { spawnSync } = require('node:child_process');
  const git = (...args) => assert.equal(spawnSync('git', args, { cwd: repo }).status, 0);
  git('init', '-q'); git('add', '.'); git('-c', 'user.name=T', '-c', 'user.email=t@example.invalid', 'commit', '-qm', 'one');
  const env = { ...process.env, HOME: home, USERPROFILE: home };
  delete env.CLAUDE_PROJECT_DIR;
  const run = (...args) => spawnSync(process.execPath, [path.join(ROOT, 'task-system', 'task.js'), 'report', ...args], { cwd: repo, env, encoding: 'utf8' });
  const r = run('--days', '0', '--json');
  assert.equal(r.status, 0, r.stderr);
  const report = JSON.parse(r.stdout);
  assert.deepEqual(report.tasks.map(x => [x.id, x.minutes, x.priced, x.pricedFrom]), [['01', 12, 748, 'record'], ['02', 5, null, null]]);
  assert.deepEqual(report.finishRefusals, { total: 1, duplicateBlocks: 1, longFiles: 1 });
  assert.deepEqual({ files: report.structure.now.codeFiles, imports: report.structure.now.imports }, { files: 2, imports: 1 });
  assert.equal(report.structure.changeByRecordedTasks.codeFiles, 1);
  assert.match(run('--days', '0').stdout, /^Harness report for .*, all time\n\nFinished tasks: 2\n  time: median 5 min, total 17 min\n/);
  assert.equal(run('--weeks').status, 1);
});
