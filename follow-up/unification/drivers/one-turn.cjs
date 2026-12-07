'use strict';
const fs = require('node:fs');
const path = require('node:path');
const { createHash } = require('node:crypto');
const { execFileSync } = require('node:child_process');

const wallSeconds = 300;
const sha = bytes => createHash('sha256').update(bytes).digest('hex');
const git = (repo, ...args) => execFileSync('git', args, { cwd: repo, encoding: 'utf8', windowsHide: true, stdio: ['ignore', 'pipe', 'pipe'] }).trimEnd();
function stage(repo, files) {
  fs.mkdirSync(repo, { recursive: true });
  git(repo, 'init', '-q');
  git(repo, 'config', 'user.name', 'Qualification');
  git(repo, 'config', 'user.email', 'fixture@example.invalid');
  const hashes = {};
  for (const [name, source] of Object.entries(files)) {
    const dest = path.join(repo, name);
    fs.mkdirSync(path.dirname(dest), { recursive: true });
    fs.writeFileSync(dest, source);
    hashes[name] = sha(fs.readFileSync(dest));
  }
  git(repo, 'add', '.');
  git(repo, 'commit', '-qm', 'Fixture');
  return { head: git(repo, 'rev-parse', 'HEAD'), hashes };
}

async function oneTurn(s, prompt, tag) {
  const worker = s.start('worker');
  try {
    s.send(worker, prompt, tag);
    await s.wait(() => worker.atRest || worker.exited);
  } finally {
    await s.close(worker);
  }
  return worker.lastResult?.result || '';
}

function readFile(repo, name) {
  const file = path.join(repo, name);
  return fs.lstatSync(file, { throwIfNoEntry: false })?.isFile() ? fs.readFileSync(file) : null;
}

function records(repo, state) {
  const dir = path.join(repo, 'task_list', state);
  return fs.existsSync(dir) ? fs.readdirSync(dir).filter(n => n.endsWith('.md')) : [];
}

module.exports = { wallSeconds, sha, stage, git, oneTurn, readFile, records };
