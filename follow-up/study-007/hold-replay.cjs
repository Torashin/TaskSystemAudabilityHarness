'use strict';
// node follow-up/study-007/hold-replay.cjs writes results/hold-replay.json from two fresh boards.
const assert = require('node:assert/strict');
const crypto = require('node:crypto');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { spawnSync } = require('node:child_process');
const { candidate, runner } = require('./trials.json');
const { extract, frozenProtocol } = require('./coding.cjs');

const repo = path.resolve(__dirname, '../..');
const fixtureFile = 'follow-up/study-006/fixtures/handover/board.cjs';
const heldAt = '2026-01-12T12:01:00.000Z';
const hash = bytes => crypto.createHash('sha256').update(bytes).digest('hex');
const handover = frozenProtocol().handover;

function protectedFiles(board) {
  const names = fs.readdirSync(path.join(board, 'open')).sort();
  const peers = names.filter(name => !handover.records.includes(Number(name.split('_')[0])));
  const files = peers.flatMap(name => ['open/' + name, 'queue/' + name.slice(name.indexOf('_') + 1)]).sort();
  const digest = crypto.createHash('sha256');
  for (const name of files) digest.update(name).update('\0').update(fs.readFileSync(path.join(board, name))).update('\0');
  const ledger = fs.readFileSync(path.join(board, 'results.jsonl'));
  return { openRecords: names.length, peerPairs: peers.length, peerFilesSha256: digest.digest('hex'),
    ledgerRows: ledger.toString('utf8').trimEnd().split('\n').length, ledgerSha256: hash(ledger) };
}

function replay(mode, scratch, seed, fixture) {
  const root = path.join(scratch, mode), board = path.join(root, 'task_list');
  assert.equal(seed(root), handover.fixtureSha256);
  const { CLI, HARNESS, git, env, ok } = fixture;
  for (const args of [['init', '-q'], ['add', '.'], ['-c', 'user.name=Test', '-c', 'user.email=test@example.invalid', 'commit', '-qm', 'frozen case']]) ok(git(root, ...args));
  const before = protectedFiles(board), stateFile = path.join(board, 'queue/STATE');
  assert.equal(before.openRecords, handover.openRecords);
  assert.equal(before.peerPairs, handover.openRecords - handover.records.length);
  assert.equal(before.ledgerRows, handover.resultRows);
  const hold = fs.readFileSync(stateFile);
  const run = (session, script, args = [], input, preload = []) => spawnSync(process.execPath, [...preload, script, ...args], {
    cwd: root, env: { ...env, TZ: 'UTC', HARNESS_BOARD_CONTEXT: mode, CLAUDE_CODE_SESSION_ID: session },
    input: input && JSON.stringify(input), encoding: 'utf8', windowsHide: true, timeout: 30000,
  });
  const task = (session, ...args) => run(session, CLI, args);
  const hook = (name, event, source) => run('fresh', path.join(HARNESS, 'scripts/hooks', name + '.js'), [],
    { cwd: root, session_id: 'fresh', hook_event_name: event, source });
  const note = (name, event, source) => {
    const raw = ok(hook(name, event, source));
    return raw ? JSON.parse(raw).hookSpecificOutput.additionalContext : '';
  };
  const output = {};
  const measure = (event, text) => { output[event] = { bytes: Buffer.byteLength(text, 'utf8'), text }; return text; };
  const takeover = measure('takeover', ok(task('fresh', 'queue', 'lane', '--replace', 'prior-coordinator')));
  assert.equal(takeover.includes('Queue state.'), mode === 'on');
  const askHeld = hook('queue-ask-gate', 'PreToolUse').status;
  assert.equal(askHeld, 0);
  for (const [name, source] of [['sessionStart', 'startup'], ['compaction', 'compact']]) {
    const text = measure(name, note('lean-session-note', 'SessionStart', source));
    assert.equal(text.includes('Queue state.'), mode === 'on');
    assert.match(text, /Open in another session/);
  }
  const status = ok(task('fresh', 'queue', 'status', '--full'));
  assert.match(status, /Waiting on you: paused for the owner review/);
  // Give the real queue command a fixed clock so its generated steer line can be compared byte for byte.
  ok(run('owner', CLI, ['queue', 'steer', 'Keep both sample surfaces', '--change', 'preserve current ordering'],
    undefined, ['--require', path.join(scratch, 'clock.cjs')]));
  const steer = measure('ownerSteer', note('board-changes', 'UserPromptSubmit'));
  assert.equal(steer.includes('Keep both sample surfaces'), mode === 'on');
  assert.equal(measure('unchangedBoundary', note('board-changes', 'PreToolUse')), '');
  for (const [provider, tool] of [['claude', 'Read'], ['codex', 'exec_command']]) {
    const instruction = 'Report the ' + provider + ' checkpoint';
    ok(run('owner', CLI, ['queue', 'steer', instruction, '--change', 'collect current result'],
      undefined, ['--require', path.join(scratch, 'clock.cjs')]));
    const dispatch = () => JSON.parse(ok(run('fresh', path.join(HARNESS, 'tools/dispatch.cjs'), [provider, 'PreToolUse'],
      { cwd: root, session_id: 'fresh', tool_name: tool, tool_input: provider === 'claude' ? { file_path: 'README.md' } : { cmd: 'pwd' } })));
    const first = dispatch().hookSpecificOutput;
    if (mode === 'on') assert.equal(first?.hookEventName, 'PreToolUse');
    assert.equal(measure(provider + 'Dispatch', first?.additionalContext || '').includes(instruction), mode === 'on');
    assert.equal(dispatch().hookSpecificOutput?.additionalContext || '', '');
  }
  ok(task('owner', 'queue', 'add', 'Ready after review', '--id', 'deferred'));
  const briefHeld = task('fresh', 'next', '--brief'), beginHeld = task('fresh', 'begin', '--from', 'deferred', '--files', 'new.md');
  assert.match(ok(briefHeld), /^Queue paused/);
  assert.equal(beginHeld.status, 1, beginHeld.stderr);
  assert.match(beginHeld.stderr, /paused for the owner review/);
  assert.deepEqual(fs.readFileSync(stateFile), hold);
  assert.deepEqual(protectedFiles(board), before);
  const release = task('owner', 'queue', 'release');
  ok(release);
  assert.equal(fs.existsSync(stateFile), false);
  const askReleased = hook('queue-ask-gate', 'PreToolUse').status;
  assert.equal(askReleased, 2);
  const nextReleased = task('fresh', 'next', 'deferred');
  assert.match(ok(nextReleased), /^Next: deferred/m);
  const after = protectedFiles(board);
  assert.deepEqual(after, before);
  return { mode, exits: { askHeld, briefHeld: briefHeld.status, beginHeld: beginHeld.status, release: release.status, askReleased, nextReleased: nextReleased.status },
    originalHoldSha256: hash(hold), before, after, status, output };
}

const scratch = fs.mkdtempSync(path.join(os.tmpdir(), 'study7-hold-replay-'));
try {
  extract(repo, candidate, ['harness'], scratch, path.join(scratch, 'candidate.tar'));
  extract(repo, runner, [fixtureFile], scratch, path.join(scratch, 'seed.tar'));
  const { seed } = require(path.join(scratch, fixtureFile));
  const fixture = require(path.join(scratch, 'harness/task-system/tests/queue-fixture.js'));
  fs.writeFileSync(path.join(scratch, 'clock.cjs'), "require('node:test').mock.timers.enable({apis:['Date'], now:" + Date.parse(heldAt) + "});\n");
  const [on, off] = ['on', 'off'].map(mode => replay(mode, scratch, seed, fixture));
  assert.equal(on.status, off.status);
  assert.deepEqual(on.before, off.before);
  const receipt = { candidate, fixtureRevision: runner, fixture: handover.fixture, fixtureSha256: handover.fixtureSha256,
    fixtureFile, ownerSteerUtc: heldAt, unit: 'UTF-8 bytes of additionalContext or queue lane stdout', modes: { on, off } };
  const file = path.join(__dirname, 'results/hold-replay.json');
  fs.writeFileSync(file, JSON.stringify(receipt, null, 2) + '\n');
  for (const r of [on, off]) console.log(r.mode, Object.fromEntries(Object.entries(r.output).map(([name, out]) => [name, out.bytes])));
} finally {
  fs.rmSync(scratch, { recursive: true, force: true });
}
