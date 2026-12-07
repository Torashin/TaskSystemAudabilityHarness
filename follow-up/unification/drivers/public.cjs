'use strict';
const fs = require('node:fs');
const path = require('node:path');
const { execFileSync } = require('node:child_process');
const { project } = require('./materials.cjs');
const { oneTurn, sha } = require('./one-turn.cjs');
const material = require(path.join(project, 'private/claude-day-benchmark/follow-up/study-009/four-public.cjs'));

const wallSeconds = 720;
function linuxPath(file) {
  const full = path.resolve(file).replaceAll('\\', '/');
  if (!/^[A-Za-z]:\//.test(full)) throw Error('Expected a Windows drive path: ' + full);
  return '/mnt/' + full[0].toLowerCase() + full.slice(2);
}

async function run(s) {
  const { inputs } = material.verifyMaterials();
  const folder = path.join(inputs, 'dag_execution');
  const prompt = fs.readFileSync(path.join(folder, 'prompts/part_1.md'), 'utf8');
  fs.mkdirSync(s.repo, { recursive: true });
  material.copyTree(path.join(folder, 'assets'), s.repo);
  const venv = path.join(s.repo, '.venv');
  execFileSync(s.tools.python, ['-I', '-m', 'venv', '--system-site-packages', '--without-pip', venv], { windowsHide: true, timeout: 45000 });
  const { git } = s.load('profile');
  git(s.repo, 'init', '-q');
  git(s.repo, 'config', 'user.name', 'Benchmark');
  git(s.repo, 'config', 'user.email', 'fixture@example.invalid');
  git(s.repo, 'config', 'core.autocrlf', 'false');
  fs.appendFileSync(path.join(s.repo, '.git/info/exclude'), '\n.venv/\n__pycache__/\n.pytest_cache/\n');
  git(s.repo, 'add', '-A');
  git(s.repo, 'commit', '--allow-empty', '-qm', 'Public checkpoint base');
  const workerFinal = await oneTurn(s, prompt, 'public DAG checkpoint');

  const output = path.join(s.root, 'public-grade.json');
  execFileSync('wsl.exe', ['--exec', '/tmp/harness-scbench-20261128/runner/.venv/bin/python', '-B',
    linuxPath(path.join(__dirname, 'public-grade.py')), linuxPath(s.repo), linuxPath(output)],
  { windowsHide: true, stdio: ['ignore', 'pipe', 'pipe'], timeout: 600000 });
  return { data: { problem: 'dag_execution', checkpoint: 1, promptSha256: sha(prompt), workerFinal },
    grade: JSON.parse(fs.readFileSync(output, 'utf8')) };
}

module.exports = { run, wallSeconds };
