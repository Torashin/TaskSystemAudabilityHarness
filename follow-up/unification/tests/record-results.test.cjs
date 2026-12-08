'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const os = require('node:os');
const { record, keepReport } = require('../record-results.cjs');

test('publication can resume after writing its result or its manifest line and preserves recorded evidence', () => {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'published-qualification-'));
  const kept = path.join(root, 'kept-data'), manifest = path.join(kept, 'MANIFEST.md');
  fs.mkdirSync(kept);
  fs.writeFileSync(manifest, '# Kept evidence\n');
  const save = n => keepReport(root, 'out.json', { checks: n }, 'grade', 'the release decision');
  const first = save(21);
  const entry = fs.readFileSync(manifest);
  assert.equal(save(21).sha256, first.sha256);
  assert.deepEqual(fs.readFileSync(manifest), entry);
  fs.writeFileSync(manifest, '# Kept evidence\n');
  assert.throws(() => save(20), /Retained file differs/);
  save(21);
  assert.deepEqual(fs.readFileSync(manifest), entry);
  assert.throws(() => save(20), /already cites/);
  assert.throws(() => record('invalid'), /Expected/);
});

test('a short write leaves no final report or citation and can be retried', t => {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'short-qualification-'));
  const kept = path.join(root, 'kept-data'), manifest = path.join(kept, 'MANIFEST.md');
  fs.mkdirSync(kept);
  fs.writeFileSync(manifest, '# Inputs\n');
  const save = () => keepReport(root, 'out.json', { checks: 1 }, 'grade', 'the decision');
  const write = fs.writeFileSync;
  const stub = t.mock.method(fs, 'writeFileSync', (file, ...args) => {
    if (!String(file).includes('.publishing-')) return write(file, ...args);
    write(file, '{');
    throw Error('short write');
  });
  assert.throws(save, /short write/);
  assert.deepEqual(fs.readdirSync(kept), ['MANIFEST.md']);
  assert.equal(fs.readFileSync(manifest, 'utf8'), '# Inputs\n');
  stub.mock.restore();
  assert.equal(save().path, 'kept-data/out.json');
});
