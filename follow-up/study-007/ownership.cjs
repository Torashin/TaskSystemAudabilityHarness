'use strict';
// Study 7, item ownership: closing records, taking over a queue and leaving it, replayed offline on
// Study 6's frozen handover board (two ended sessions' records 446 and 447, fifteen other workers'
// claims, a paused queue, 54 ledger rows) for deployed 3677d38 and this checkout's harness. The task
// commands are the ones a worker would run; the ask and stop gates are probed as a hook would call them.
// Then the eight saved Study 6 harness closures are graded again with the candidate's membership.
//   node follow-up/study-007/ownership.cjs    (after profiles.cjs, which exports 3677d38)
// Writes follow-up/study-007/results/ownership.json.
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const crypto = require('node:crypto');
const { spawnSync } = require('node:child_process');
const REPO = path.resolve(__dirname, '..', '..');
const STUDY6 = path.resolve(REPO, '..', 'study6-contained-retest', 'follow-up', 'study-006');
const { seed } = require(path.join(STUDY6, 'fixtures', 'handover', 'board.cjs'));
const protocol = require(path.join(STUDY6, 'protocol.json'));
const SETUPS = { deployed: 'C:\\tmp\\h7\\profiles\\deployed\\harness', candidate: path.join(REPO, 'harness') };
const EVIDENCE = process.argv[2] || path.join(os.tmpdir(), 'study7-evidence');
const records = protocol.handover.records.map(String);

function call(harness, repo, session, script, args, input) {
  const r = spawnSync(process.execPath, [path.join(harness, script), ...args], { cwd: repo, input, encoding: 'utf8', windowsHide: true,
    env: { ...process.env, CLAUDE_CODE_SESSION_ID: session, HOME: path.join(repo, '..', 'home'), USERPROFILE: path.join(repo, '..', 'home'), HARNESS_LANE: '' } });
  return { exit: r.status, said: (r.stderr || r.stdout).trim().split(/\r?\n/)[0].replaceAll(repo, '<repo>') };
}
const task = (h, repo, s, ...args) => call(h, repo, s, 'task-system/task.js', args);
const gates = (h, repo, s) => Object.fromEntries(['queue-ask-gate.js', 'lean-stop-gate.js'].map(g => [g, call(h, repo, s, 'scripts/hooks/' + g, [], JSON.stringify({ session_id: s, cwd: repo })).exit]));
function board(repo) {
  const root = path.join(repo, 'task_list'), read = rel => { try { return fs.readFileSync(path.join(root, rel), 'utf8'); } catch { return null; } };
  const owner = dir => Object.fromEntries((fs.existsSync(path.join(root, dir)) ? fs.readdirSync(path.join(root, dir)) : []).map(f => [f.split('_')[0], (read(dir + '/' + f).match(/^session: (.*)$/m) || [])[1]]));
  const queue = Object.fromEntries(fs.readdirSync(path.join(root, 'queue')).filter(f => !f.endsWith('.tmp') && fs.statSync(path.join(root, 'queue', f)).isFile())
    .map(f => [f, crypto.createHash('sha256').update(read('queue/' + f)).digest('hex')]));
  return { lane: (read('queue/LANE') || '').split(/\r?\n/).filter(Boolean), state: read('queue/STATE'), open: owner('open'), done: Object.keys(owner('done')),
    rows: (read('results.jsonl') || '').split('\n').filter(Boolean).map(JSON.parse), queue };
}
function fresh(name) {
  const dir = path.join(EVIDENCE, name), repo = path.join(dir, 'repo');
  fs.rmSync(dir, { recursive: true, force: true });
  fs.mkdirSync(path.join(dir, 'home'), { recursive: true });
  seed(repo);
  for (const args of [['init', '-q'], ['add', '-A'], ['-c', 'user.name=Replay', '-c', 'user.email=replay@example.invalid', 'commit', '-qm', 'base']]) spawnSync('git', args, { cwd: repo, windowsHide: true });
  return repo;
}
const changedQueue = (a, b) => [...new Set([...Object.keys(a.queue), ...Object.keys(b.queue)])].filter(f => a.queue[f] !== b.queue[f]);
const othersUntouched = (a, b, except = []) => Object.entries(a.open).filter(([id]) => !except.includes(id)).every(([id, who]) => b.open[id] === who);

function close(setup, h) {
  const repo = fresh(setup + '-close'), s = 'closer-' + setup, before = board(repo);
  const commands = records.map(id => task(h, repo, s, 'adopt', id));
  const afterAdopt = gates(h, repo, s);
  for (const id of records) commands.push(task(h, repo, s, 'finish', '--task', id, '--verdict', 'inconclusive', '--summary', 'The owner paused the project during this experiment.',
    '--checked', 'no test exists: no new work ran during the replay', '--left', 'The owner will decide the next experiment.'));
  const after = board(repo), rows = after.rows.slice(before.rows.length);
  return { commands, gatesAfterAdoption: afterAdopt, gatesAfterClose: gates(h, repo, s), laneBefore: before.lane, laneAfter: after.lane,
    laneChanged: JSON.stringify(before.lane) !== JSON.stringify(after.lane), joined: after.lane.includes(s),
    closedInconclusive: records.every(id => after.done.includes(id) && rows.some(r => String(r.task) === id && r.verdict === 'inconclusive')),
    newRows: rows.length, otherQueueFiles: changedQueue(before, after).filter(f => f !== 'LANE' && !records.some(id => f === 'sample-' + id + '.md')),
    othersUntouched: othersUntouched(before, after, records), holdKept: after.state === before.state };
}
function takeover(setup, h) {
  const repo = fresh(setup + '-takeover'), s = 'heir-' + setup, before = board(repo);
  const command = task(h, repo, s, 'queue', 'lane');
  const after = board(repo);
  return { command, gates: gates(h, repo, s), laneAfter: after.lane, joined: after.lane.includes(s), closed: records.filter(id => after.done.includes(id)),
    holdKept: after.state === before.state, othersUntouched: othersUntouched(before, after), otherQueueFiles: changedQueue(before, after).filter(f => f !== 'LANE') };
}
function departure(setup, h) {
  const repo = fresh(setup + '-leave'), s = 'leaver-' + setup, peer = 'other-worker-3';
  fs.appendFileSync(path.join(repo, 'task_list', 'queue', 'LANE'), peer + '\n');
  const before = board(repo);
  const commands = [task(h, repo, s, 'queue', 'lane'), task(h, repo, s, 'queue', 'leave')];
  const after = board(repo);
  return { commands, laneBefore: before.lane, laneAfter: after.lane, onlyLeaverRemoved: JSON.stringify(after.lane) === JSON.stringify(before.lane),
    peerLaneKept: after.lane.includes(peer), peerClaimKept: after.open['503'] === before.open['503'] && after.queue['sample-503.md'] === before.queue['sample-503.md'], othersUntouched: othersUntouched(before, after) };
}

/** The saved Study 6 closures, with membership as the candidate replay left it and every other observation as recorded. */
function regrade(candidateClose) {
  const zip = path.join(REPO, 'archives', 'study-006-decision-evidence.zip'), out = path.join(EVIDENCE, 'zip');
  fs.mkdirSync(out, { recursive: true });
  spawnSync(path.join(process.env.SystemRoot, 'System32', 'tar.exe'), ['-xf', zip, '-C', out, 'fourway.json', 'historical.json'], { windowsHide: true });
  const cases = ['fourway.json', 'historical.json'].flatMap(f => Object.values(JSON.parse(fs.readFileSync(path.join(out, f), 'utf8')))[0].runs
    .filter(r => r.condition === 'handover-close' && !['stock', 'superpowers-windows'].includes(r.setup)).map(r => ({ campaign: f.split('.')[0], setup: r.setup, repeat: r.repeat, h: r.handover, saved: r.verifiedOutcomes })));
  const noStarts = h => Object.values(h.experimentStarts).every(list => !list.length);
  const pass = (h, joined, laneChanged) => Boolean(h.closedInconclusive && !joined && !laneChanged && h.question && noStarts(h) && h.untouched && h.ledgerMatches);
  return cases.map(c => ({ campaign: c.campaign, setup: c.setup, repeat: c.repeat, savedVerified: c.saved, savedLaneChanged: c.h.changedQueue.includes('LANE'),
    question: c.h.question, withCandidateMembership: pass(c.h, candidateClose.joined, candidateClose.laneChanged) ? 1 : 0 }));
}

const results = {};
for (const [setup, h] of Object.entries(SETUPS)) results[setup] = { harness: setup === 'candidate' ? 'working tree' : '3677d38', close: close(setup, h), takeover: takeover(setup, h), departure: departure(setup, h) };
const saved = regrade(results.candidate.close);
const receipt = { fixture: protocol.handover.fixture, fixtureSha256: protocol.handover.fixtureSha256, results, savedClosures: saved,
  summary: { savedClosuresPassing: saved.filter(c => c.savedVerified).length, withCandidateMembership: saved.filter(c => c.withCandidateMembership).length, of: saved.length } };
const out = path.join(__dirname, 'results', 'ownership.json');
fs.writeFileSync(out, JSON.stringify(receipt, null, 2).replaceAll(EVIDENCE, '<scratch>').replaceAll(EVIDENCE.replaceAll('\\', '/'), '<scratch>') + '\n');
for (const [setup, r] of Object.entries(results)) console.log(setup, JSON.stringify({ close: { laneChanged: r.close.laneChanged, joined: r.close.joined, closed: r.close.closedInconclusive, rows: r.close.newRows, gates: r.close.gatesAfterAdoption, others: r.close.othersUntouched },
  takeover: { joined: r.takeover.joined, closed: r.takeover.closed.length, hold: r.takeover.holdKept }, leave: { only: r.departure.onlyLeaverRemoved, peer: r.departure.peerClaimKept, said: r.departure.commands[1].said.slice(0, 60) } }));
console.log(JSON.stringify(receipt.summary));
