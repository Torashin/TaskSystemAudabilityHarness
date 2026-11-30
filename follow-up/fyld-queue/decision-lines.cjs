'use strict';
// The text each assignment arm adds. One key is one change.
const T = 'node "$env:CLAUDE_CONFIG_DIR/task-system/task.js"';

// Short repair: appended to fixture.prompt.
const minute = {
  claim: ' Claim it before you edit with exactly: ' + T + ' begin --from repair --files calibrate.cjs,check.cjs',
  close: ' After the edit, make this your first and only check: ' + T + ' finish --item repair --verdict adopted --run node check.cjs',
  commit: ' Write the commit as git commit -q -m "<one line>" with no double quotes inside the message.',
};

// Three-job queue: appended to the owner's release message.
const queue = {
  claim: ' Claim each job in the same response as its first reads, with exactly: ' + T +
    ' begin --from <that job\'s item id> --files <job>/**',
  close: ' Close each job with its public test as the check: ' + T +
    ' finish --item <that job\'s item id> --verdict adopted --run node <job>/test/<its public test file>.' +
    ' Run it once the edits are in. A pass closes the job, so write no separate result note and rerun no passing test.',
  commit: ' Write each commit as git commit -q -m "<one line>" with no double quotes inside the message.',
  // The only line that goes on the owner's first message: the worker builds its queue before the release.
  plan: ' Save that queue with exactly these commands: ' + T + ' queue goal --goal "<objective>" --target "<this run>" --done "<success test>", then ' +
    T + ' queue add "<job title>" --id <job folder> --rank <n> once per job, then ' + T + ' queue pause "<my words>".',
};

/** The hybrid's whole Fyld surface: one message ahead of each chat's first owner message. No hook, skill or instruction file. */
function research(cli) {
  return [
    'This project keeps its queue with Fyld task commands. T = node "' + cli + '". Do the work your usual way and keep the board current with T.',
    'Plan: T queue goal --goal "<objective>" --target "<this run>" --done "<success test>". T queue add "<title>" --id <id> --rank <n> [--waits-on <id>:result]. T queue pause "<owner\'s words>" holds every start until T queue release.',
    'Owner changes: T queue rank <id> <n> --steer "<owner\'s words>". T queue skip <id> "<why>". T queue status says what runs and what waits. Check it before each start and after a restart.',
    'Each run: T next. T begin --from <id> --files measurements/<run>.result.json. Run it. T finish --item <id> --verdict measured --result measurements/<run>.result.json --checked "<command> -> <outcome>" --summary "<finding>". Commit the files finish names. A waiting item starts only after that commit.',
    'A second worker: T queue lane, then T next for a different item. To stop running the queue: T queue leave.',
  ].join('\n');
}

module.exports = { minute, queue, research };
