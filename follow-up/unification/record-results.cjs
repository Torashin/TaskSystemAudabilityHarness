'use strict';
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { createHash } = require('node:crypto');
const { withBoardLock } = require('../../harness/task-system/queue-claim.js');
const { checkout } = require('./drivers/materials.cjs');
const { relativePin } = require('./drivers/pin.cjs');
const ordinary = require('./qualification-results.cjs');
const { publicResults } = require('./public-results.cjs');
const queue = require('./queue-results.cjs');
const { keepBytes } = require('./retain-receipts.cjs');

function keepReport(root, filename, result, command, reader) {
  const kept = path.join(root, 'kept-data'), file = path.join(kept, filename);
  const bytes = Buffer.from(JSON.stringify(result, null, 2) + '\n');
  const hash = createHash('sha256').update(bytes).digest('hex');
  return withBoardLock(path.join(root, 'task_list'), 'qualification-receipts', () => {
    const manifest = path.join(kept, 'MANIFEST.md'), prefix = '- [' + filename + '](' + filename + ') ';
    const entry = prefix + '`' + hash + '` from `' + command + '`. Read by ' + reader + '.';
    const existing = fs.readFileSync(manifest, 'utf8').split(/\r?\n/).find(line => line.startsWith(prefix));
    if (existing) assert.equal(existing, entry, 'The retained manifest already cites a different report');
    keepBytes(file, bytes, hash);
    if (!existing) fs.appendFileSync(manifest, '\n' + entry + '\n');
    return { path: 'kept-data/' + filename, sha256: hash };
  });
}

function record(item) {
  assert(['ordinary', 'public', 'queue', 'handoff'].includes(item), 'Expected an ordinary, public, queue or handoff result');
  const pin = JSON.parse(fs.readFileSync(path.join(checkout, relativePin), 'utf8'));
  const dir = path.join(checkout, 'kept-data', 'unified-' + pin.commit.slice(0, 12) + '-receipts');
  const result = item === 'ordinary' ? ordinary.report(dir) : item === 'public' ? publicResults(dir) : queue.report(item, dir);
  const kept = keepReport(checkout, '2026-12-08-repaired-' + item + '.json', result,
    'node follow-up/unification/record-results.cjs ' + item, 'the repaired qualification decision');
  return { ...kept, item: result.item, liveRuns: result.liveRuns, pass: result.pass };
}

if (require.main === module) {
  try { console.log(JSON.stringify(record(process.argv[2]))); }
  catch (err) { console.error(err.message); process.exitCode = 1; }
}
module.exports = { record, keepReport };
