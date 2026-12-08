'use strict';
const assert = require('node:assert/strict');
const crypto = require('node:crypto');
const fs = require('node:fs');
const path = require('node:path');
const { withBoardLock } = require('../../harness/task-system/queue-claim.js');
const { checkout, lib, digest } = require('./drivers/materials.cjs');
const { readPin } = require('./qualification-results.cjs');
const { schedule } = require('./subscription.cjs');

function keepBytes(file, bytes, hash) {
  if (fs.existsSync(file)) {
    assert.equal(digest(file), hash, 'Retained file differs: ' + path.basename(file));
    return;
  }
  const scratch = fs.mkdtempSync(path.join(path.dirname(file), '.publishing-'));
  const staged = path.join(scratch, path.basename(file));
  try {
    fs.writeFileSync(staged, bytes, { flag: 'wx' });
    fs.linkSync(staged, file);
  } finally {
    if (fs.existsSync(staged)) fs.unlinkSync(staged);
    fs.rmdirSync(scratch);
  }
}

function retain(item, root, live, pin) {
  const dir = 'unified-' + pin.commit.slice(0, 12) + '-receipts';
  const kept = path.join(root, 'kept-data'), target = path.join(kept, dir);
  const manifest = path.join(kept, 'MANIFEST.md'), reader = { ordinary: 'qualification-results.cjs',
    public: 'public-results.cjs', queue: 'queue-results.cjs', handoff: 'queue-results.cjs' }[item];
  const requests = schedule(item);
  return withBoardLock(path.join(root, 'task_list'), 'qualification-receipts', () => {
    const entries = fs.readFileSync(manifest, 'utf8').split(/\r?\n/);
    fs.mkdirSync(target, { recursive: true });
    let count = 0;
    for (const req of requests) {
      const name = req.id + '.receipt.json', file = path.join(live, name);
      if (!fs.existsSync(file)) continue;
      const bytes = fs.readFileSync(file), r = JSON.parse(bytes);
      for (const key of ['id', 'workload', 'arm', 'provider', 'repeat']) assert.equal(r[key], req[key], file);
      assert.equal(r.pin, pin.commit);
      assert.equal(r.pinSha256, pin.sha256);
      const hash = crypto.createHash('sha256').update(bytes).digest('hex'), dest = path.join(target, name);
      const rel = dir + '/' + name, prefix = '- [' + rel + '](' + rel + ') ';
      const existing = entries.find(line => line.startsWith(prefix));
      if (existing) assert(existing.startsWith(prefix + '`' + hash + '` '), 'Different hash already recorded for ' + name);
      keepBytes(dest, bytes, hash);
      if (!existing) {
        const cmd = 'node follow-up/unification/drivers/run.cjs ' +
          [req.workload, req.provider, req.arm, req.repeat, req.total, req.codex].join(' ');
        const entry = prefix + '`' + hash + '` from `' + cmd + '`. Read by `follow-up/unification/' + reader + '`.';
        fs.appendFileSync(manifest, '\n' + entry + '\n');
        entries.push(entry);
      }
      count++;
    }
    return { item, count, expected: requests.length, directory: target };
  });
}

if (require.main === module) {
  try {
    const item = process.argv[2], pin = readPin(), rt = lib('benchmark').runtime();
    const profile = require(path.join(rt.e2e, 'profile.cjs'));
    console.log(JSON.stringify(retain(item, checkout, path.join(profile.ROOT, 'unified-' + pin.commit), pin)));
  } catch (err) { console.error(err.message); process.exitCode = 1; }
}
module.exports = { retain, keepBytes };
