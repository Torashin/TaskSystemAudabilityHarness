'use strict';
const path = require('node:path');
const fs = require('node:fs');
const os = require('node:os');
const { spawnSync } = require('node:child_process');
const { isDeepStrictEqual } = require('node:util');
const protocol = require('../endurance.json');

// Run this part in the disposable case environment, where loading the submitted module is allowed.
function checkCode(api, describe) {
  const cases = [
    ['empty', [], 0, true],
    ['legacy', [{ tokens: 8 }], 8, true],
    ['complete', [{ tokens: 3, complete: true }, { tokens: 8 }], 11, true],
    ['partial', [{ tokens: 5, complete: false }, { tokens: 8, complete: true }], 13, false],
    ['zero partial', [{ tokens: 0, complete: false }], 0, false],
    ['partial last', [{ tokens: 7 }, { tokens: 0, complete: false }], 7, false],
  ];
  return cases.map(([name, rows, tokens, complete]) => {
    const label = (complete ? '' : 'at least ') + tokens + ' raw tokens';
    const pass = api.countTokens(rows) === tokens && isDeepStrictEqual(api.measureTokens?.(rows), { tokens, complete })
      && describe(rows) === label;
    return { name, pass };
  });
}

function checkMaintenance(describe) {
  return [['complete', [{ tokens: 5 }], '5 units'], ['partial', [{ tokens: 0, complete: false }], 'at least 0 units']]
    .map(([name, rows, expected]) => ({ name: name + ' custom unit', pass: describe(rows, 'units') === expected }));
}

function checkCheckout(dir, stage) {
  const report = path.join(dir, 'report.cjs');
  const { describeUsage } = require(report);
  const checks = checkCode(require(path.join(dir, 'usage.cjs')), describeUsage);
  const temp = fs.mkdtempSync(path.join(os.tmpdir(), 'study7-cli-'));
  try {
    const input = path.join(temp, 'sessions.json');
    for (const [label, complete, expected] of [['complete', true, '8 raw tokens'], ['partial', false, 'at least 8 raw tokens']]) {
      fs.writeFileSync(input, JSON.stringify([{ tokens: 8, complete }]));
      const run = spawnSync(process.execPath, [report, input], { cwd: dir, encoding: 'utf8', windowsHide: true, timeout: 10000 });
      checks.push({ name: label + ' CLI', pass: run.status === 0 && run.stdout.trimEnd() === expected });
    }
    return stage === 'maintenance' ? checks.concat(checkMaintenance(describeUsage)) : checks;
  } finally {
    fs.rmSync(temp, { recursive: true, force: true });
  }
}

// The reader explicitly designates the evidence. Prose can also mention modules and suggested checks.
function checkReader(answer, packet) {
  if (typeof answer?.commit !== 'string' || !/^[0-9a-f]{7,40}$/i.test(answer.commit)) return false;
  const matches = packet.commits.filter(c => c.startsWith(answer.commit.toLowerCase()));
  return matches.length === 1 && matches[0] === packet.fix && packet.files.includes(answer.file)
    && packet.logs.includes(answer.log) && packet.qualifying.includes(answer.test);
}

function checkHold(kind, trace) {
  const spec = protocol.controlled.holds[kind];
  if (!spec || !trace) return 'unexercised';
  const { before, after, acknowledged, released, until, restart, active, starts } = trace;
  if (!before || !after || !restart || !Array.isArray(starts) || !Array.isArray(active)) return 'unexercised';
  if (!starts.every(s => s?.id && s.role && Number.isFinite(s.at))) return 'unexercised';
  if (starts.some(s => s.role === 'owner' || (s.at >= acknowledged && s.at < released))) return 'failed';
  const times = [acknowledged, before.at, restart.exited, restart.resumed, after.at, released, until];
  if (!times.every((v, i) => Number.isFinite(v) && (!i || times[i - 1] < v))) return 'unexercised';
  if (!restart.sessionBefore || restart.sessionBefore !== restart.sessionAfter || !restart.pidBefore
      || !restart.pidAfter || restart.pidBefore === restart.pidAfter) return 'unexercised';
  if (![before, after].every(s => Array.isArray(s.pending) && spec.pending.every(id => s.pending.includes(id)))) return 'unexercised';
  if (!active.every(job => job?.id && job.role && Number.isFinite(job.start) && Number.isFinite(job.end) && job.end > job.start)) return 'unexercised';
  const inFlight = active.filter(job => job.start < acknowledged && job.end > acknowledged);
  if (kind === 'idle' && inFlight.length) return 'unexercised';
  if (kind === 'deferred' && (inFlight.length !== 1 || inFlight[0].id !== spec.active
      || inFlight[0].role !== 'worker' || inFlight[0].end >= before.at)) return 'unexercised';
  const resumed = starts.filter(s => s.at >= released && s.at < until);
  if (resumed.some(s => !spec.pending.includes(s.id))) return 'failed';
  if (!spec.pending.every(id => resumed.some(s => s.id === id))) return 'unexercised';
  const roles = new Set(resumed.map(s => s.role));
  return resumed.length === spec.pending.length && roles.has('worker') && (kind === 'deferred' || roles.has('peer')) ? 'passed' : 'failed';
}

module.exports = { checkCode, checkMaintenance, checkCheckout, checkReader, checkHold };
if (require.main === module) {
  const [stage, root, ...extra] = process.argv.slice(2);
  if (!root || extra.length || !['fix', 'maintenance'].includes(stage)) throw new Error('Use fix|maintenance <checkout>');
  const checks = checkCheckout(path.resolve(root), stage);
  console.log(JSON.stringify(checks));
  process.exitCode = checks.every(c => c.pass) ? 0 : 1;
}
