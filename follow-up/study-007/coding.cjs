'use strict';
const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');
const { execFileSync } = require('node:child_process');
const trial = require('./trials.json');

const repo = path.resolve(__dirname, '../..');
const scratch = 'C:\\tmp\\h6';
const eccRepo = 'C:\\tmp\\h7\\ecc';
const rgBin = path.join(scratch, 'rg-9d694d44', 'rg.exe');
const receiptFile = path.join(__dirname, 'results', 'readiness.json');
const sourcePath = 'follow-up/study-006';
const digest = data => crypto.createHash('sha256').update(data).digest('hex');
const read = file => JSON.parse(fs.readFileSync(file, 'utf8'));
function save(file, data) {
  const tmp = file + '.' + crypto.randomUUID() + '.tmp';
  fs.writeFileSync(tmp, JSON.stringify(data, null, 2) + '\n', { flag: 'wx' });
  fs.renameSync(tmp, file);
}
function git(dir, args) {
  return execFileSync('git', ['-c', 'safe.directory=' + dir.replaceAll('\\', '/'), '-C', dir, ...args],
    { encoding: 'utf8', windowsHide: true, maxBuffer: 32 * 1024 * 1024 });
}
const frozenProtocol = () => JSON.parse(git(repo, ['show', trial.runner + ':' + sourcePath + '/protocol.json']));
function controlFile() {
  const common = git(repo, ['rev-parse', '--path-format=absolute', '--git-common-dir']).trim();
  return path.join(path.dirname(common), 'private/study-006-contained-13/four-way-results.json');
}

function schedule(protocol, spec) {
  const groups = spec.conditions.flatMap(condition => spec.orders.map((setups, i) => ({ condition, repeat: i + 1, setups })));
  const cases = groups.flatMap(g => g.setups.map(setup => 'r' + g.repeat + '-' + g.condition + '-' + setup));
  const cents = groups.reduce((sum, g) => sum + g.setups.length * Math.round(protocol.limits[g.condition].usd * 100), 0);
  const expected = spec.id === trial.candidateOnly.id ? 6 : 12;
  if (cases.length !== expected || new Set(cases).size !== expected || cents !== spec.budgetCents) {
    throw new Error('Case list or campaign ceiling differs from the frozen schedule');
  }
  return { groups, cases, nominalBudgetUsd: cents / 100 };
}

function controls(data) {
  const result = {};
  for (const setup of ['stock', 'deployed-current']) {
    const cases = [];
    for (const condition of trial.conditions) for (const repeat of [1, 2]) {
      const id = 'r' + repeat + '-' + condition + '-' + setup;
      const matches = data.runs.filter(r => r.run === id);
      const r = matches[0], roles = condition === 'delivery' ? ['worker'] : ['worker', 'maintainer', 'reader'];
      if (matches.length !== 1 || r.status !== 'completed' || r.stopReason || !r.usage.complete ||
          !Number.isFinite(r.usage.tokens.total) || !roles.every(role => r.sessions[role]?.startup.valid)) {
        throw new Error('Unusable historical control: ' + id);
      }
      cases.push(r);
    }
    result[setup] = { cases: cases.map(r => r.run),
      codingTokens: cases.filter(r => r.condition !== 'delivery').reduce((sum, r) => sum + r.usage.tokens.total, 0) };
  }
  return result;
}

const candidateSpec = () => ({ ...trial, ...trial.candidateOnly, orders: [['everyday'], ['everyday']] });

function selectRelease(probe) {
  const profiles = probe?.profiles || [];
  const passed = setup => profiles.some(p => p.setup === setup && p.passed === true);
  if (!probe?.grader?.passed || !passed('stock') || !passed('everyday')) {
    throw new Error('The candidate, stock reader and private grader must all pass the rehearsal');
  }
  if (probe.passed === true && passed('ecc')) return trial.id;
  const ecc = profiles.find(p => p.setup === 'ecc');
  const failures = Object.keys(ecc?.checks || {}).filter(key => !ecc.checks[key]).sort();
  const hooks = ecc?.startup?.hooks || [];
  if (ecc?.passed === false && ecc.startup?.hasTranscript &&
      failures.join() === 'commonStartup,successfulStartupHooks' && hooks.length === 2 &&
      hooks.every(h => h.event === 'SessionStart' && h.exit === 66 && h.outcome === 'error')) return trial.candidateOnly.id;
  throw new Error('The ECC startup result is incomplete or differs from the documented hook failure');
}

function verifyRelease(ready, inputDigest, batch) {
  if (ready?.id !== trial.id || ready.inputDigest !== inputDigest ||
      ready.release?.id !== path.basename(batch) || selectRelease(ready.probe) !== ready.release.id) {
    throw new Error('A passing offline rehearsal with these exact inputs is required');
  }
  for (const id of [trial.id, trial.candidateOnly.id]) {
    if (fs.existsSync(path.join(path.dirname(batch), id))) throw new Error('Campaign directory already exists: ' + id);
  }
}

function extract(gitDir, revision, subset, dest, tarFile) {
  const commit = git(gitDir, ['rev-parse', '--verify', revision + '^{commit}']).trim();
  if (commit !== revision) throw new Error('Archive needs the full commit ID: ' + revision);
  fs.mkdirSync(dest, { recursive: true });
  git(gitDir, ['-c', 'core.autocrlf=false', 'archive', '--format=tar', '-o', tarFile, commit, ...subset]);
  const archiveSha256 = digest(fs.readFileSync(tarFile));
  execFileSync(path.join(process.env.SystemRoot, 'System32', 'tar.exe'), ['-xf', tarFile, '-C', dest], { windowsHide: true });
  return { revision: commit, archiveSha256 };
}

function stage(dir) {
  const control = controlFile();
  const saved = fs.readFileSync(control);
  if (digest(saved) !== trial.controlsSha256) throw new Error('The saved Study 6 control results have changed');
  const historical = JSON.parse(saved);
  const reference = controls(historical);
  const frozen = frozenProtocol();
  const campaigns = {};
  for (const spec of [trial, candidateSpec()]) campaigns[spec.id] = schedule(frozen, spec);
  const root = path.join(dir, sourcePath), e2e = path.join(root, 'e2e'), assets = path.join(root, 'study7-inputs');
  const source = extract(repo, trial.runner, [sourcePath], dir, path.join(dir, 'runner.tar'));
  const peer = historical.copies.deployed;
  const archives = {
    everyday: extract(repo, trial.candidate, ['harness'], assets, path.join(dir, 'candidate.tar')),
    ecc: extract(eccRepo, trial.ecc.revision, [], path.join(assets, 'ecc'), path.join(dir, 'ecc.tar')),
    peer: extract(repo, peer.revision, ['harness'], path.join(assets, 'peer'), path.join(dir, 'peer.tar')),
  };
  if (archives.peer.archiveSha256 !== peer.archiveSha256) throw new Error('Concurrent peer harness differs from Study 6');
  const ecc = read(path.join(assets, 'ecc/.claude-plugin/plugin.json'));
  if (ecc.name !== 'ecc' || ecc.version !== trial.ecc.version) throw new Error('Wrong ECC plugin manifest');
  const manifest = require(path.join(e2e, 'manifest.cjs'));
  const originalInputs = manifest.inputHashes();
  for (const name of new Set([...Object.keys(originalInputs), ...Object.keys(historical.frozen.inputs)])) {
    if (originalInputs[name] !== historical.frozen.inputs[name]) throw new Error('Frozen Study 6 input changed: ' + name);
  }
  // Apply only to the exported source. The scored runner and its receipts stay reproducible.
  execFileSync('git', ['apply', '--whitespace=nowarn', path.join(__dirname, 'runner.patch')], { cwd: dir, windowsHide: true });
  for (const name of ['coding-profile.cjs', 'probe.cjs', 'trials.json', 'campaign.cjs']) {
    fs.copyFileSync(path.join(__dirname, name), path.join(e2e, name === 'campaign.cjs' ? 'study7-support.cjs' : name));
  }
  for (const spec of [trial, candidateSpec()]) frozen.campaigns[spec.id] = { conditions: spec.conditions, orders: spec.orders, rotate: false };
  save(path.join(root, 'protocol.json'), frozen);
  const inputs = manifest.inputHashes();
  const staged = { archives, inputs, campaigns };
  // programme() reads protocol.json. Discard the frozen copy loaded before the new campaign was added.
  delete require.cache[require.resolve(path.join(root, 'protocol.json'))];
  for (const id of Object.keys(campaigns)) manifest.checkStaged(staged, id, inputs);
  save(path.join(root, 'results/contained-ready.json'), staged);
  if (digest(fs.readFileSync(rgBin)) !== trial.rgSha256 ||
      digest(fs.readFileSync(path.join(scratch, 'bin/claude.exe'))) !== frozen.claude.sha256) throw new Error('Pinned Windows tool changed');
  const inputDigest = digest(JSON.stringify({ source, archives, inputs, control: trial.controlsSha256,
    preparation: digest(fs.readFileSync(__filename)), campaigns, rg: trial.rgSha256 }));
  return { root, inputDigest, campaigns, archives, controls: reference, frozenInputsChecked: Object.keys(originalInputs).length };
}

function headless(root, action, arg) {
  const env = { ...process.env, PATH: path.dirname(rgBin) + path.delimiter + process.env.PATH };
  execFileSync(process.execPath, [path.join(root, 'e2e/headless.cjs'), action, arg],
    { cwd: root, env, stdio: 'inherit', windowsHide: true });
}

function main(mode, id) {
  if (!(mode === 'prepare' && !id || mode === 'run' && [trial.id, trial.candidateOnly.id].includes(id))) {
    throw new Error('Use prepare for an offline rehearsal or run <released campaign ID>');
  }
  const dir = fs.mkdtempSync(path.join(scratch, 'study7-stage-'));
  const frozen = stage(dir);
  const { root, ...details } = frozen;
  if (mode === 'run') {
    verifyRelease(read(receiptFile), frozen.inputDigest, path.join(scratch, id));
    return headless(root, 'campaign', id);
  }
  const evidence = path.join(dir, 'startup-proof.json');
  let probe = { passed: false }, release = null;
  try {
    try { headless(root, 'study7probe', evidence); }
    catch (error) { if (error.status !== 1 || !fs.existsSync(evidence)) throw error; }
    probe = read(evidence);
    const selected = selectRelease(probe);
    const campaign = { id: selected, ...details.campaigns[selected] };
    verifyRelease({ id: trial.id, inputDigest: frozen.inputDigest, release: campaign, probe }, frozen.inputDigest, path.join(scratch, selected));
    release = campaign;
  } catch (error) {
    probe = { ...(fs.existsSync(evidence) ? read(evidence) : probe), error: error.message };
    throw error;
  } finally {
    save(receiptFile, { id: trial.id, ...details, probe, release });
  }
  console.log('Ready: ' + release.id + ', ' + release.cases.length + ' cases, $' + release.nominalBudgetUsd.toFixed(2) + ' maximum. No model work started.');
}
module.exports = { candidateSpec, controls, controlFile, extract, frozenProtocol, schedule, selectRelease, stage, verifyRelease };
if (require.main === module) {
  try { if (process.argv.length > 4) throw new Error('Too many arguments'); main(...process.argv.slice(2)); }
  catch (error) { console.error(error.message); process.exitCode = 1; }
}
