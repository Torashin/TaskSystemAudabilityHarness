'use strict';
const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');
const { execFileSync } = require('node:child_process');

const checkout = path.resolve(__dirname, '../../..');
const project = 'C:/Users/james/Documents/TaskSystemAudabilityHarness';
const history = path.join(project, 'private/overnight-2026-12-04-v3');
const lib = name => require(path.join(history, name + '.cjs'));
const json = file => JSON.parse(fs.readFileSync(file, 'utf8'));
const deployed = path.join(project, 'private/overnight-2026-12-04-v2/deployed.zip');
const deployedSha = '2bcc4097f5d1f85d6f18c7c68851f23e9d09f3aad0b9d12cb0e5d611d36ba8f4';
const tar = path.join(process.env.SystemRoot, 'System32/tar.exe');
const git = (...args) => execFileSync('git', ['-C', checkout, ...args], { encoding: 'utf8', windowsHide: true }).trim();
function digest(file) {
  if (fs.statSync(file).size < 1024 * 1024) return crypto.createHash('sha256').update(fs.readFileSync(file)).digest('hex');
  const hash = crypto.createHash('sha256'), fd = fs.openSync(file, 'r'), chunk = Buffer.alloc(1024 * 1024);
  try {
    let n;
    while ((n = fs.readSync(fd, chunk, 0, chunk.length)) > 0) hash.update(chunk.subarray(0, n));
    return hash.digest('hex');
  } finally { fs.closeSync(fd); }
}

function stage(arm, dir, tree) {
  fs.mkdirSync(dir);
  if (arm === 'deployed') {
    if (digest(deployed) !== deployedSha) throw Error('Deployed archive differs from the saved release');
    execFileSync(tar, ['-xf', deployed, '-C', dir], { windowsHide: true });
    return path.join(dir, 'harness');
  }
  if (!/^[0-9a-f]{40}$/.test(tree) || git('cat-file', '-t', tree) !== 'tree') throw Error('Expected a pinned harness tree');
  const bytes = execFileSync('git', ['-C', checkout, 'archive', tree], { maxBuffer: 96 * 1024 * 1024, windowsHide: true });
  execFileSync(tar, ['-xf', '-', '-C', dir], { input: bytes, windowsHide: true });
  return dir;
}

function install(harness, home, arm, profile) {
  const env = profile.cleanEnv({ ...profile.isolatedEnv(home), CODEX_HOME: path.join(home, '.codex'), PATH: process.env.PATH });
  const args = arm === 'candidate' ? ['--home', home] : [home, path.join(path.dirname(home), 'installation.json')];
  execFileSync(process.execPath, [path.join(harness, 'tools/install.cjs'), ...args], { cwd: harness, env, windowsHide: true, timeout: 120000 });
}

module.exports = { checkout, project, history, lib, json, git, digest, stage, install, deployed, deployedSha, tar };
