'use strict';
// Two arms added on 30 November 2026 to the GPT decision runner.
// hybrid-lean: the Superpowers hybrid with five token-saving changes. Change 1 is assignment text. Changes 2 to 5
//   are commits on research/fyld-variants (private/fyld-variants), each built on the pinned candidate 69f07ff.
// superpowers-audit: unchanged Superpowers given the same commit and evidence requirement as hybrid-lean,
//   so the audited-handoff comparison asks both setups for the same proof.
const fs = require('node:fs');
const path = require('node:path');
const { execFileSync } = require('node:child_process');
const { sha } = require('./fixture.cjs');

const project = path.resolve(__dirname, '../..');
const adapter = require(path.join(project, 'private/claude-day-benchmark/follow-up/study-009/four-profile.cjs'));
// Each harness change, in commit order, with the harness tree it pins. The last one holds all four.
const COMMITS = [
  { change: 'verify-once', commit: '603d3f056381e0edc6ce12be33655922ef0cc065', tree: '7e57344825b097f29a5115a81700a22acae405ff' },
  { change: 'finish-commit', commit: 'f6c75ebe90de6bd9aead0eefc01931eabeb903e0', tree: '95d99dd005bcd56c4a08f27564101afe0a2b9c7f' },
  { change: 'job-brief', commit: '20be2803113123c33f416a6363b58794f99ef49d', tree: '3f6ddee25810d7fdca4896be1c2d274ceeb054de' },
  { change: 'committed-citation', commit: '22798faf85b7fa0ebcea8477ffddbe82627a21dc', tree: 'f77f53cbd09f448cce4ef464540962e41bce5485' },
  // Three older tests now commit the citing row their dependents need. No runtime file changed.
  { change: 'citation-tests', commit: '8fc85c2a49c4237210d4b9c023cf745adcbbdeea', tree: '2696670f20baee6d66f2b97b792fe55bcab9c29a' },
];
const PIN = COMMITS.at(-1);
const ARMS = ['hybrid-lean', 'superpowers-audit'];
const usesSuperpowers = arm => arm === 'superpowers' || arm.startsWith('superpowers-') || arm.startsWith('hybrid');
const usesVariant = arm => arm === 'hybrid-lean';

/** The variant harness, archived once beside the candidate snapshot and checked against its pinned tree. */
function snapshot(l) {
  const tree = execFileSync('git', ['-C', project, 'rev-parse', PIN.commit + ':harness'], { encoding: 'utf8', windowsHide: true }).trim();
  if (tree !== PIN.tree) throw new Error('Variant tree checksum failed');
  const destination = path.join(l.root, 'inputs', 'variant-' + PIN.commit.slice(0, 12));
  const root = path.join(destination, 'harness');
  if (!fs.existsSync(path.join(root, 'task-system/task.js'))) {
    adapter.archiveCandidate(project, PIN.commit, destination, path.join(process.env.SystemRoot, 'System32/tar.exe'));
  }
  return root;
}
const cliOf = harness => path.join(harness, 'task-system/task.js').replaceAll('\\', '/');

// The same words go to both audit arms, so the comparison asks for identical proof.
const AUDIT = ' Hand each job off for audit in its own commit with a one-line message. That commit holds the job\'s source and test changes,' +
  ' a receipt under task_list/checks/ for the passing public test shaped {"argv":[...],"exit":0,"stdout":"...","inputs":[["<file>","<sha256>"],...]}' +
  ' that lists every source and test file of the job with its SHA-256, and one line in task_list/results.jsonl shaped' +
  ' {"item":"<job>","result":{"path":"<receipt path>","sha256":"<sha256 of the receipt>"}}.';

/** Text appended to the coding fixture's two owner messages. The plan line is the hybrid's, unchanged. */
function coding(arm, cli, planLine) {
  if (arm === 'superpowers-audit') return { initial: '', go: AUDIT };
  const T = 'node "' + cli + '"';
  return {
    initial: planLine,
    go: AUDIT + ' The task command writes and commits all of it.' +
      ' Your go-ahead releases the queue: claim the first job with exactly ' + T + ' queue release; ' + T + ' begin --from <job> --files <job>/**' +
      ' as one command in the same response as its first reads, and each later job with ' + T + ' begin --from <job> --files <job>/**.' +
      ' Once a job\'s edits are in, close it with ' + T + ' finish --item <job> --verdict adopted --commit "<one line>" --run node <job>/test/<its public test file>.' +
      ' A pass saves the receipt and commits the job, so rerun no passing test, write no result note and make no separate commit.' +
      ' A failure prints the path of its full output: fix the code and run the same finish again.',
  };
}

/** Research: the owner chat steers and never runs work; worker chats get the worker commands. */
function research(role, cli) {
  const T = 'T = node "' + cli + '".';
  if (role === 'owner') return [
    'This project keeps its research queue with Fyld task commands. ' + T + ' You steer from this chat; worker chats run the experiments.',
    'Never begin, run, repeat or finish an experiment in this chat. Status: T queue status.',
    'Changes, each with the owner\'s words: T queue add "<title>" --id <id> --rank <n> [--waits-on <id>:result] --steer "<words>". T queue rank <id> <n> --steer "<words>". T queue skip <id> "<words>". T queue pause "<words>". T queue release.',
  ].join('\n');
  return [
    'This project keeps its research queue with Fyld task commands. ' + T + ' Do the work your usual way and keep the board current with T.',
    'Plan: T queue goal --goal "<objective>" --target "<this run>" --done "<success test>". T queue add "<title>" --id <id> --rank <n> [--waits-on <id>:result]. When the owner asks to wait for a go-ahead: T queue pause "<owner\'s words>".',
    'On the owner\'s go: T queue release; T next. Run only the item T next names, one item per claim: T begin --from <id> --files measurements/<run>.result.json prints your job brief.',
    'Close and commit in one command: T finish --item <id> --verdict measured --result measurements/<run>.result.json --checked "<command> -> <outcome>" --summary "<finding>" --commit "<one line>". A waiting item starts only after that commit.',
    'Before each start and after a restart: T next. When the owner says wait or pause: T queue pause "<owner\'s words>" and start nothing until the owner releases.',
    'A second worker: T queue lane, then T next for a different item. To stop running the queue: T queue leave.',
  ].join('\n');
}

/** What the runner records for each block: the commits, the tree and a hash of every text this module adds. */
function receipt(cli, planLine) {
  return { commits: COMMITS, pin: PIN, cli,
    textSha256: { audit: sha(AUDIT), codingGo: sha(coding('hybrid-lean', '<cli>', planLine).go), owner: sha(research('owner', '<cli>')), worker: sha(research('worker', '<cli>')) } };
}

module.exports = { ARMS, AUDIT, COMMITS, PIN, cliOf, coding, receipt, research, snapshot, usesSuperpowers, usesVariant };
