'use strict';
// Price each token-saving change from saved GPT receipts: every worker model request is put in one step
// category by the shell commands it issued, and carries that request's own token count.
// A shell command is not a model request: one request may issue several commands, and its category is the
// first match in STEPS order. Requests that issued no command (edits, plans, answers) count as "work".
const fs = require('node:fs');
const path = require('node:path');

const STEPS = [
  ['claim-retry', c => /\bbegin --from\b/.test(c.command) && c.exitCode !== 0],
  ['harness-reading', c => /task-system[\\/][\w-]+\.js['"]?\s*(-|\||$|;)/.test(c.command) && /Get-Content|Select-String|\bcat\b|\brg\b/.test(c.command)],
  ['release', c => /\bqueue release\b/.test(c.command) && !/\bbegin --from\b/.test(c.command)],
  ['commit-retry', c => /\bgit commit\b/.test(c.command) && c.exitCode !== 0],
  ['finish', c => /task\.js"? finish\b/.test(c.command)],
  ['commit', c => /\bgit (add|commit)\b/.test(c.command)],
  ['claim', c => /\bbegin --from\b/.test(c.command)],
  ['plan', c => /\bqueue (goal|add|pause)\b/.test(c.command)],
  ['status', c => /\bqueue status\b|task\.js"? next\b|\bgit (status|log|diff|show)\b/.test(c.command)],
  ['test', c => /\bnode\s+['"]?[\w./\\-]*test[\w./\\-]*\.js/.test(c.command)],
  ['skill-reading', c => /SKILL\.md|[\\/]skills[\\/]/.test(c.command)],
  ['reading', c => /Get-Content|Select-String|Get-ChildItem|\brg\b/.test(c.command)],
];

const lines = file => fs.readFileSync(file, 'utf8').split(/\r?\n/).filter(Boolean).map(JSON.parse);

/** events: one role's .gpt.jsonl entries. Returns one entry per request: its tokens and its commands. */
function requests(events) {
  const list = [];
  for (const e of events) {
    if (e.type === 'usage') list.push({ tokens: e.last.total, cacheRead: e.last.cacheRead, commands: [] });
    else if (e.type === 'command' && list.length) list.at(-1).commands.push(e);
  }
  return list;
}

/** A green run of a job's public test that a later finish --run repeats, or a green run after an earlier green
 *  run of the same test with no failing run between. Only runs inside one request sequence are compared. */
function repeatChecks(list) {
  const seen = new Map();
  let count = 0;
  for (const r of list) for (const c of r.commands) {
    const test = c.command.match(/\bnode\s+['"]?([\w./\\-]*test[\w./\\-]*\.js)/)?.[1]?.replaceAll('\\', '/');
    const viaFinish = /\bfinish\b.*--run/.test(c.command);
    if (!test) continue;
    const key = test.replace(/^.*?([\w-]+\/test\/|test\/)/, '$1');
    if (c.exitCode === 0 && seen.get(key) === 'green') count++;
    seen.set(key, c.exitCode === 0 ? 'green' : 'red');
    if (viaFinish && c.exitCode === 0) seen.delete(key);
  }
  return count;
}

/** Requests from the first refused claim up to, not including, the first claim that succeeded after it. */
function claimRetry(list) {
  const claims = c => /\bbegin --from\b/.test(c.command);
  const first = list.findIndex(r => r.commands.some(c => claims(c) && c.exitCode !== 0));
  if (first < 0) return { requests: 0, tokens: 0 };
  const success = list.findIndex((r, i) => i > first && r.commands.some(c => claims(c) && c.exitCode === 0));
  const spent = list.slice(first, success < 0 ? list.length : success);
  return { requests: spent.length, tokens: spent.reduce((n, r) => n + r.tokens, 0) };
}

function classify(list) {
  const out = {};
  for (const r of list) {
    const step = STEPS.find(([, test]) => r.commands.some(test))?.[0] || (r.commands.length ? 'other' : 'work');
    out[step] ||= { requests: 0, tokens: 0 };
    out[step].requests++;
    out[step].tokens += r.tokens;
  }
  return out;
}

const RESEARCH_ROLES = ['worker', 'owner', 'resumedDeferred', 'resumedIdle', 'peer'];
/** Research: per chat, its requests, the experiments it ran itself, its refused claims and its separate commits. */
function researchRoles(folder) {
  return Object.fromEntries(RESEARCH_ROLES.filter(role => fs.existsSync(path.join(folder, role + '.gpt.jsonl'))).map(role => {
    const list = requests(lines(path.join(folder, role + '.gpt.jsonl'))), cmds = list.flatMap(r => r.commands), steps = classify(list);
    return [role, { requests: list.length, tokens: list.reduce((n, r) => n + r.tokens, 0),
      experimentRuns: cmds.filter(c => /\bnode\b[^;|]*experiment\.cjs/.test(c.command)).length,
      failedClaims: cmds.filter(c => /\bbegin --from\b/.test(c.command) && c.exitCode !== 0).length,
      commitCommands: cmds.filter(c => /\bgit commit\b/.test(c.command)).length,
      statusRequests: steps.status?.requests || 0, harnessReadingRequests: steps['harness-reading']?.requests || 0 }];
  }));
}

/** The worker log of every completed run in a GPT report, classified. */
function report(file) {
  const data = JSON.parse(fs.readFileSync(file, 'utf8'));
  return data.rows.filter(row => row.startupValid).map(row => {
    const block = data.blocks.find(b => fs.existsSync(path.join(b.root, 'private-receipts', row.run, 'worker.gpt.jsonl')));
    if (!block) return { run: row.run, arm: row.arm, missing: true };
    const folder = path.join(block.root, 'private-receipts', row.run);
    const list = requests(lines(path.join(folder, 'worker.gpt.jsonl')));
    return { run: row.run, arm: row.arm, repeat: row.repeat, ...(row.kind === 'research' ? { roles: researchRoles(folder) } : {}),
      workerRequests: list.length, workerTokens: list.reduce((n, r) => n + r.tokens, 0),
      steps: classify(list), repeatChecks: repeatChecks(list), claimRetry: claimRetry(list),
      failedClaims: list.flatMap(r => r.commands).filter(c => /\bbegin --from\b/.test(c.command) && c.exitCode !== 0).length,
      failedCommits: list.flatMap(r => r.commands).filter(c => /\bgit commit\b/.test(c.command) && c.exitCode !== 0).length,
      shellCommands: list.reduce((n, r) => n + r.commands.length, 0) };
  });
}

// The five changes, where each lives, and the local tests that establish its behavior.
const VT = 'private/fyld-variants/harness/task-system/tests/test_variant_savings.js', RT = 'follow-up/fyld-queue/gpt-variant.test.cjs';
const CHANGES = [
  { change: 'release-before-claim', revision: 'assignment text in gpt-variant.cjs (textSha256.codingGo)', tests: [RT + ': an early claim on the paused queue fails and the go-ahead command releases and claims in one PowerShell line'] },
  { change: 'job-brief', revision: '20be2803113123c33f416a6363b58794f99ef49d', tests: [VT + ': a claim prints the job brief, and next reprints it with the latest owner words after a steer or restart'] },
  { change: 'verify-once', revision: '603d3f056381e0edc6ce12be33655922ef0cc065', tests: [VT + ': a failed check keeps its full output locally and shows the last lines with the path',
    VT + ': a pass is kept for unchanged inputs and dropped after an edit', VT + ': a passing finish answers in one line with the proof path',
    'harness/task-system/tests/test_verified_check.js: interrupted publication recovers the original output without a second execution'] },
  { change: 'finish-commit', revision: 'f6c75ebe90de6bd9aead0eefc01931eabeb903e0', tests: [VT + ': finish --commit commits the claimed files, the proof and the board files, and nothing else',
    VT + ': the committed handoff reproduces in a fresh clone', VT + ': a multi-line or empty commit message is refused before the check runs'] },
  { change: 'research-owner-control', revision: '22798faf85b7fa0ebcea8477ffddbe82627a21dc and owner/worker lines in gpt-variant.cjs (textSha256.owner, worker)',
    tests: [VT + ': owner controls hold on the task command, and a dependent run needs a committed and cited result',
      VT + ': finish --commit on a measurement commits the result with its citation, so the dependent is ready at once',
      RT + ': both audit arms carry the same requirement, and the owner chat is never told to run work'] },
];

if (require.main === module) {
  const dir = path.join(__dirname, 'decision/gpt');
  fs.writeFileSync(path.join(dir, 'variants.json'), JSON.stringify({ base: '69f07ff09e48a23d87014813f9e41641d1f78830', superpowers: '22f0b463e7a5e579904dd6211a520321035526f7',
    variant: require('./gpt-variant.cjs').receipt('<cli>', '<plan line>'), changes: CHANGES }, null, 2) + '\n');
  const out = { generated: new Date().toISOString(), note: 'Worker requests only. Tokens are each request\'s own raw tokens. A step takes the first matching category.',
    queue: report(path.join(dir, 'queue.json')), research: report(path.join(dir, 'research.json')) };
  fs.writeFileSync(path.join(dir, 'variant-steps.json'), JSON.stringify(out, null, 2) + '\n');
  for (const r of out.queue) console.log(r.run, r.workerRequests, r.workerTokens, JSON.stringify(r.steps), 'repeat', r.repeatChecks, 'failedClaims', r.failedClaims, 'failedCommits', r.failedCommits);
}

module.exports = { STEPS, claimRetry, classify, repeatChecks, requests, report };
