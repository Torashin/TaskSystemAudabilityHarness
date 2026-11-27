'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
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
