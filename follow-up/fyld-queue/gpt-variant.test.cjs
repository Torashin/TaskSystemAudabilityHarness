'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { execFileSync, spawnSync } = require('node:child_process');
const gv = require('./gpt-variant.cjs');
const gp = require('./gpt-profile.cjs');
const { argsFor } = require('./gpt-decision.cjs');

const project = path.resolve(__dirname, '../..');
const worktree = path.join(project, 'private/fyld-variants');
const cli = path.join(worktree, 'harness/task-system/task.js').replaceAll('\\', '/');

test('the pinned variant commit holds the pinned harness tree, and each change is a separate commit', () => {
  const rev = (...args) => execFileSync('git', ['-C', project, 'rev-parse', ...args], { encoding: 'utf8' }).trim();
  for (const c of gv.COMMITS) assert.equal(rev(c.commit + ':harness'), c.tree, c.change);
  assert.equal(rev(gv.COMMITS[0].commit + '^'), '69f07ff09e48a23d87014813f9e41641d1f78830');
  for (let i = 1; i < gv.COMMITS.length; i++) assert.equal(rev(gv.COMMITS[i].commit + '^'), gv.COMMITS[i - 1].commit);
});

test('the new arms run and get only the files their setup uses', () => {
  for (const arm of gv.ARMS) assert.ok(argsFor('queue', [arm], 1));
  const l = { plugin: 'C:/p/plugin', candidate: 'C:/p/candidate', template: 'C:/p/home', variant: 'C:/p/variant' };
  const read = arm => Object.keys(gp.permissions('C:/w/repo', l, arm).filesystem);
  assert.ok(read('hybrid-lean').includes('C:/p/variant/task-system') && read('hybrid-lean').includes('C:/p/plugin'));
  assert.ok(!read('hybrid-lean').some(f => f.startsWith('C:/p/candidate')));
  assert.ok(read('superpowers-audit').includes('C:/p/plugin'));
  assert.ok(!read('superpowers-audit').some(f => /candidate|variant|home/.test(f)));
  assert.deepEqual(read('hybrid').filter(f => f.startsWith('C:/p/')).sort(),
    ['C:/p/candidate/checks', 'C:/p/candidate/core', 'C:/p/candidate/scripts/lib', 'C:/p/candidate/task-system', 'C:/p/plugin']);
});

test('both audit arms carry the same requirement, and the owner chat is never told to run work', () => {
  const plan = ' PLAN';
  const audit = gv.coding('superpowers-audit', cli, plan), lean = gv.coding('hybrid-lean', cli, plan);
  assert.deepEqual([audit.initial, lean.initial], ['', plan]);
  assert.ok(audit.go === gv.AUDIT && lean.go.startsWith(gv.AUDIT));
  assert.match(lean.go, /queue release; node ".*" begin --from <job> --files <job>\/\*\*/);
  assert.match(lean.go, /--commit "<one line>" --run node <job>\/test\//);
  const owner = gv.research('owner', cli), worker = gv.research('worker', cli);
  assert.doesNotMatch(owner, /T begin|T finish|T next/);
  assert.match(worker, /T begin --from <id>/);
  assert.match(worker, /--commit "<one line>"/);
});

test('an early claim on the paused queue fails and the go-ahead command releases and claims in one PowerShell line', t => {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'release-claim-'));
  const home = fs.mkdtempSync(path.join(os.tmpdir(), 'release-home-'));
  t.after(() => { fs.rmSync(root, { recursive: true, force: true }); fs.rmSync(home, { recursive: true, force: true }); });
  const env = { ...Object.fromEntries(Object.entries(process.env).filter(([k]) => !/^(GIT_|CLAUDE_|CODEX_|HARNESS_)/i.test(k))),
    HOME: home, USERPROFILE: home, CLAUDE_CODE_SESSION_ID: 'worker' };
  const git = (...args) => execFileSync('git', args, { cwd: root, env });
  git('init', '-q'); git('config', 'user.name', 'T'); git('config', 'user.email', 't@example.invalid');
  fs.mkdirSync(path.join(root, 'intervals/src'), { recursive: true });
  fs.writeFileSync(path.join(root, 'intervals/src/index.js'), 'module.exports = 1;\n');
  git('add', '.'); git('commit', '-qm', 'base');
  const T = (...args) => spawnSync(process.execPath, [cli, ...args], { cwd: root, env, encoding: 'utf8' });
  assert.equal(T('queue', 'goal', '--goal', 'Three jobs', '--target', 'this run', '--done', 'all pass').status, 0);
  assert.equal(T('queue', 'add', 'Merge intervals', '--id', 'intervals', '--rank', '1').status, 0);
  assert.equal(T('queue', 'pause', 'wait for my go-ahead').status, 0);
  const early = T('begin', '--from', 'intervals', '--files', 'intervals/**');
  assert.notEqual(early.status, 0);
  assert.match(early.stderr, /paused/i);
  const command = 'node "' + cli + '" queue release; node "' + cli + '" begin --from intervals --files intervals/**';
  assert.ok(gv.coding('hybrid-lean', cli, '').go.includes(command.replace('intervals --files intervals', '<job> --files <job>').replace('from intervals', 'from <job>')));
  const ps = spawnSync('powershell.exe', ['-NoProfile', '-Command', command], { cwd: root, env, encoding: 'utf8' });
  assert.equal(ps.status, 0, ps.stderr);
  assert.match(ps.stdout, /Queue released\.[\s\S]*Task \d+ begun: .*\(files: intervals\/\*\*\); queue item intervals taken/);
  assert.match(ps.stdout, /^Job intervals: Merge intervals$/m);
});
