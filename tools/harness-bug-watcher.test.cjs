'use strict';
const assert = require('node:assert/strict');
const { spawn } = require('node:child_process');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { createInterface } = require('node:readline');
const test = require('node:test');
const { scan } = require('./watch-harness-bugs.cjs');

test('watching seeds existing reports and queues each new or changed entry once', t => {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'harness-bug-report-'));
  t.after(() => fs.rmSync(root, { recursive: true, force: true }));
  const report = path.join(root, 'HARNESS_BUGS.md'), inbox = path.join(root, 'inbox');
  const initial = '# Harness bugs\n\n## 1. Old issue\n\n- Seen: command prints an extra line.\n';
  fs.writeFileSync(report, initial.replace(/\n/g, '\r\n'));
  assert.deepEqual(scan(report, inbox).files, []);
  fs.writeFileSync(report, initial + '\n## 2. New issue\n\n- Seen: page omits the next stage.\n');
  const { files } = scan(report, inbox);
  assert.equal(files.length, 1);
  assert.match(fs.readFileSync(files[0], 'utf8'), /## Use case\n\n- Seen: page omits the next stage\./);
  assert.deepEqual(scan(report, inbox).files, []);
  fs.writeFileSync(report, initial.replace('extra line', 'duplicate line') + '\n## 2. New issue\n\n- Seen: page omits the next stage.\n');
  const edited = scan(report, inbox).files;
  assert.equal(edited.length, 1);
  assert.match(fs.readFileSync(edited[0], 'utf8'), /Old issue[\s\S]*duplicate line[\s\S]*## Regression check/);
});

test('the live watcher picks up an atomic save after recording the earlier issues', { timeout: 10000 }, async t => {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'harness-bug-watch-'));
  const report = path.join(root, 'HARNESS_BUGS.md'), inbox = path.join(root, 'inbox');
  const initial = '## 1. Reviewed\n\nPreviously checked.\n## 2. Pending\n\nNeeds a test.\n';
  fs.writeFileSync(report, initial);
  const watcher = spawn(process.execPath, [path.join(__dirname, 'watch-harness-bugs.cjs'), report, '--after', '1', '--inbox', inbox],
    { stdio: ['ignore', 'pipe', 'inherit'], windowsHide: true });
  t.after(() => { watcher.kill(); fs.rmSync(root, { recursive: true, force: true }); });
  const lines = createInterface({ input: watcher.stdout })[Symbol.asyncIterator]();
  assert.match((await lines.next()).value, /New regression use case: .*2-pending/);
  assert.match((await lines.next()).value, /Watching 2 report entries/);
  const replacement = report + '.save';
  fs.writeFileSync(replacement, initial + '## 3. New finding\n\nQueue output is stale.\n');
  fs.renameSync(replacement, report);
  assert.match((await lines.next()).value, /New regression use case: .*3-new-finding/);
});
