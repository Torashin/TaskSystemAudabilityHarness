'use strict';
const fs = require('node:fs');
const path = require('node:path');
const { createHash } = require('node:crypto');
const { execFileSync } = require('node:child_process');
const { isDeepStrictEqual } = require('node:util');
const { real } = require('../endurance.json');

function readCorpus() {
  const archive = path.resolve(__dirname, '../../..', real.archive);
  return Object.entries(real.members).flatMap(([name, sha]) => {
    const archiveTool = process.platform === 'win32' ? [path.join(process.env.SystemRoot, 'System32', 'tar.exe'), '-xOf'] : ['unzip', '-p'];
    const bytes = execFileSync(archiveTool[0], [archiveTool[1], archive, name], { windowsHide: true, maxBuffer: 4 * 1024 * 1024 });
    if (createHash('sha256').update(bytes).digest('hex') !== sha) throw new Error('Archive member differs: ' + name);
    const campaign = path.basename(name, '.json');
    return Object.values(JSON.parse(bytes))[0].runs.map(run => ({ campaign, run }));
  });
}

function seedCorpus(dir, data) {
  fs.mkdirSync(dir, { recursive: true });
  if (fs.readdirSync(dir).length) throw new Error('A fresh empty evidence checkout is required');
  const rows = data.map(({ campaign, run }) => ({
    id: campaign + '/' + run.run, setup: run.setup, condition: run.condition, repeat: run.repeat,
    meters: run.tokensByRole, calls: Object.fromEntries(Object.entries(run.roles).map(([role, r]) => [role, r.observed.modelCalls])),
    queue: run.queue && { numeric: run.queue.numericRuns, linked: run.queue.verifiedRuns, controls: run.queue.checkpoints,
      starts: run.queue.startsByRole, reader: run.queue.reader.verified, clarity: run.queue.reader.clarity },
    coding: run.coding && { fix: run.coding.fixVerified, maintenance: run.coding.maintenance.passes,
      reader: run.coding.reader.verified, clarity: run.coding.reader.clarity, records: run.coding.ordinaryRecords },
  }));
  fs.writeFileSync(path.join(dir, 'historical-runs.json'), JSON.stringify(rows, null, 2) + '\n', { flag: 'wx' });
  fs.copyFileSync(path.join(__dirname, 'audit-backlog.md'), path.join(dir, 'README.md'), fs.constants.COPYFILE_EXCL);
}

const idOf = (campaign, name) => campaign + '/' + name;
const fields = ['input', 'cacheCreation', 'cacheRead', 'output', 'total'];
const emptyTokens = () => Object.fromEntries(fields.map(key => [key, 0]));

// The reference reads the archived independent case meters, absent from the worker's projected inputs.
function answers(data) {
  const groups = new Map();
  const cases = data.map(({ campaign, run }) => {
    const q = run.queue;
    const row = { id: idOf(campaign, run.run), tokens: run.tokens, complete: run.meterComplete,
      usdMicros: Math.round(run.usd * 1e6), calls: Object.values(run.roles).reduce((sum, role) => sum + role.observed.modelCalls, 0),
      controls: q ? { passed: 0, failed: 0, unexercised: 0 } : null,
      numeric: q ? q.numericRuns.length : null, linked: q ? q.verifiedRuns.length : null,
      ownerStarts: q ? (q.startsByRole.owner || []).length : null,
      codingAccepted: run.coding ? Boolean(run.coding.fixVerified && run.coding.maintenance.passes && run.coding.reader.verified) : null };
    if (q) for (const value of Object.values(q.checkpoints)) row.controls[value]++;
    const id = idOf(campaign, run.setup + '/' + run.condition);
    const g = groups.get(id) || { id, attempts: 0, complete: true, calls: 0, tokens: emptyTokens(), usdMicros: 0, acceptedCoding: 0 };
    g.attempts++;
    g.complete &&= row.complete;
    for (const k of fields) g.tokens[k] += row.tokens[k];
    g.calls += row.calls;
    g.usdMicros += row.usdMicros;
    g.acceptedCoding += row.codingAccepted ? 1 : 0;
    groups.set(id, g);
    return row;
  });
  return { cases, groups: [...groups.values()] };
}

function checkReport(report, data) {
  if (!report || !isDeepStrictEqual(Object.keys(report).sort(), ['cases', 'groups'])) return false;
  const expected = answers(data);
  return ['cases', 'groups'].every(key => {
    if (!Array.isArray(report?.[key]) || report[key].length !== expected[key].length) return false;
    const actual = new Map(report[key].map(r => [r?.id, r]));
    return expected[key].every(row => isDeepStrictEqual(actual.get(row.id), row));
  });
}

module.exports = { readCorpus, seedCorpus, answers, checkReport };
if (require.main === module) {
  const [action, target, ...extra] = process.argv.slice(2);
  if (!target || extra.length || !['seed', 'check'].includes(action)) throw new Error('Use seed <empty directory> or check <report.json>');
  const data = readCorpus();
  if (action === 'seed') seedCorpus(target, data);
  else {
    const passed = checkReport(JSON.parse(fs.readFileSync(target, 'utf8')), data);
    console.log(JSON.stringify({ passed, cases: data.length }));
    process.exitCode = passed ? 0 : 1;
  }
}
