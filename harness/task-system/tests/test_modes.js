'use strict';
// Modes a user turns on for a chat (task.js mode).
// Run: node --test task-system/tests/test_modes.js
const test = require('node:test'), assert = require('node:assert/strict');
const fs = require('node:fs'), os = require('node:os'), path = require('node:path');
const { randomUUID } = require('node:crypto');
const { spawnSync } = require('node:child_process');
const HARNESS = path.resolve(__dirname, '..', '..');
const modes = require('../modes.js');

function chat(t) {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'modes-')), session = randomUUID();
  fs.mkdirSync(path.join(root, 'task_list'));
  spawnSync('git', ['init', '-q'], { cwd: root });
  t.after(() => { fs.rmSync(root, { recursive: true, force: true }); fs.rmSync(modes.stateFile(session), { force: true }); });
  const env = { ...process.env, CLAUDE_CODE_SESSION_ID: session, ECC_TASK_FLOW: 'lean' };
  for (const key of ['CODEX_SESSION_ID', 'CODEX_THREAD_ID']) delete env[key];
  const run = (script, args, input = '') => spawnSync(process.execPath, [path.join(HARNESS, script), ...args], { cwd: root, env, encoding: 'utf8', input });
  return {
    root,
    cli: (...args) => { const r = run('task-system/task.js', args); assert.equal(r.status, 0, r.stderr); return r.stdout; },
    refused: (...args) => { const r = run('task-system/task.js', args); assert.equal(r.status, 1); return r.stderr; },
    start: source => { const r = run('scripts/hooks/lean-session-note.js', [], JSON.stringify({ cwd: root, session_id: session, source })); return r.stdout ? JSON.parse(r.stdout).hookSpecificOutput.additionalContext : ''; },
  };
}

test('a mode gives its rules when it is turned on and again after compaction; fast and cheap exclude each other', t => {
  const c = chat(t);
  assert.match(c.cli('mode', 'fast'), /mode: fast\.[\s\S]*# Fast mode is on/);
  assert.doesNotMatch(c.cli('mode', 'fast'), /# Fast mode/, 'rules already given are not repeated');
  const swapped = c.cli('mode', 'cheap');
  assert.match(swapped, /mode: cheap\.[\s\S]*# Cheap mode is on/);
  assert.match(c.start('compact'), /^# Cheap mode is on/);
  assert.doesNotMatch(c.start('resume'), /mode is on/, 'a resumed chat still has them');
  assert.match(c.cli('mode', 'cheap', 'off'), /mode: normal\./);
  c.cli('mode', 'cheap');
  assert.match(c.cli('mode', 'fast', 'off'), /mode: cheap\./, 'turning one off leaves the other');
  c.cli('mode', 'fast');
  assert.match(c.cli('mode', 'normal'), /mode: normal\./);
  assert.equal(c.start('compact'), '');
  c.cli('mode', 'fast');
  assert.match(c.cli('mode', 'traceable'), /mode: fast, traceable\.[\s\S]*# High traceability mode is on/, 'traceable goes with either');
  assert.match(c.start('compact'), /# Fast mode is on[\s\S]*# High traceability mode is on/);
  assert.match(c.refused('mode', 'quick'), /usage: task\.js mode/);
});
