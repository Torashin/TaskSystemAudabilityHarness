'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { once } = require('node:events');
const { spawn, spawnSync } = require('node:child_process');

const dispatcher = path.resolve(__dirname, '../../tools/dispatch.cjs');
const gitBash = 'C:/Program Files/Git/bin/bash.exe';
const bash = process.platform === 'win32' && fs.existsSync(gitBash) ? gitBash : 'bash';
const head = "printf 'ready\\n'\nIFS= read -r reply\n";
const tail = "printf 'original tail\\n'";

function fixture(t) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'running-script-edits-'));
  const jobs = [];
  t.after(async () => {
    for (const { child } of jobs) {
      if (child.exitCode === null && child.signalCode === null) child.kill();
    }
    await Promise.allSettled(jobs.map(job => job.closed));
    fs.rmSync(dir, { recursive: true, force: true });
  });
  async function start(file) {
    const child = spawn(bash, ['--noprofile', '--norc', file], {
      cwd: dir, env: { ...process.env, BASH_ENV: '' }, windowsHide: true,
    });
    let stdout = '', stderr = '';
    const closed = once(child, 'close');
    closed.catch(() => {});
    jobs.push({ child, closed });
    child.stdout.setEncoding('utf8').on('data', chunk => { stdout += chunk; });
    child.stderr.setEncoding('utf8').on('data', chunk => { stderr += chunk; });
    const [ready] = await once(child.stdout, 'data', { signal: AbortSignal.timeout(5000) });
    assert.equal(ready, 'ready\n');
    return async () => {
      child.stdin.end('continue\n');
      const [code] = await closed;
      assert.equal(code, 0, stderr);
      return stdout;
    };
  }
  return { dir, start };
}

function proposal(provider, tool, dir, file) {
  const updated = "printf 'edited tail\\n'";
  if (provider === 'codex') {
    const rel = path.relative(dir, file).replace(/\\/g, '/');
    const command = ['*** Begin Patch', '*** Update File: ' + rel, '@@', '-' + tail, '+' + updated, '*** End Patch'].join('\n');
    return { tool_name: 'apply_patch', tool_input: { command } };
  }
  const edit = tool === 'Edit' ? { old_string: tail, new_string: updated } : { content: head + updated + '\n' };
  return { tool_name: tool, tool_input: { file_path: file, ...edit } };
}

function refusal(provider, tool, dir, file) {
  const input = { cwd: dir, session_id: 'editing-session-' + path.basename(dir), ...proposal(provider, tool, dir, file) };
  const result = spawnSync(process.execPath, [dispatcher, provider, 'PreToolUse'], {
    cwd: dir, input: JSON.stringify(input), encoding: 'utf8', timeout: 10000, windowsHide: true,
  });
  if (provider === 'claude' && result.status === 2) return result.stderr.trim();
  assert.equal(result.status, 0, result.stderr);
  const out = JSON.parse(result.stdout).hookSpecificOutput;
  return out?.permissionDecision === 'deny' ? out.permissionDecisionReason : '';
}

test('Bash runs an inserted step when a live script is rewritten in place', async t => {
  const { dir, start } = fixture(t);
  const file = path.join(dir, 'batch.sh');
  const original = head + '#' + 'x'.repeat(262144) + '\n' + tail + '\n';
  fs.writeFileSync(file, original);
  const finish = await start(file);
  // The added comment extends past the part of the script Bash had buffered at the read.
  fs.writeFileSync(file, '#' + 'y'.repeat(524288) + "\nprintf 'new step\\n'\n" + original);
  assert.equal(await finish(), 'ready\nnew step\nready\noriginal tail\n');
});

for (const [provider, tools] of [['claude', ['Edit', 'Write']], ['codex', ['apply_patch']]]) {
  test(provider + ' refuses writes to an open Bash script until both readers exit', async t => {
    const { dir, start } = fixture(t);
    const file = path.join(dir, 'batch script.sh');
    const spare = path.join(dir, 'other', path.basename(file));
    fs.mkdirSync(path.dirname(spare));
    fs.writeFileSync(file, head + tail + '\n');
    fs.copyFileSync(file, spare);
    const first = await start(file), second = await start(file);
    for (const tool of tools) {
      assert.equal(refusal(provider, tool, dir, spare), '');
      assert.match(refusal(provider, tool, dir, file), /Bash.*batch script\.sh/);
    }
    assert.equal(await first(), 'ready\noriginal tail\n');
    assert.match(refusal(provider, tools[0], dir, file), /Bash.*batch script\.sh/);
    assert.equal(await second(), 'ready\noriginal tail\n');
    for (const tool of tools) assert.equal(refusal(provider, tool, dir, file), '');
  });
}
