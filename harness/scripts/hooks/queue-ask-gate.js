// PreToolUse hook for AskUserQuestion (lean profile). In queue mode (queue.js inQueue: this session
// took a queue item) an unattended lane cannot wait on the owner. Interactive lanes can ask.
// Fails open on an internal error.
const { boardOf } = require('../../task-system/lean-board.js');
const { inQueue, AWAY } = require('../../task-system/queue.js');
const { laneMode } = require('../../task-system/queue-claim.js');

let d = '';
process.stdin.on('data', c => d += c);
process.stdin.on('end', () => {
  try {
    const inp = JSON.parse(d || '{}');
    const board = boardOf(inp.cwd || process.cwd()), session = inp.session_id || '';
    if (board && inQueue(board, session) && laneMode(board, session) === 'unattended') {
      console.error('[Hook] ' + AWAY + ' If the item cannot go on without the owner, finish it with --verdict inconclusive and the question in --left, then run task.js next.');
      process.exit(2);
    }
  } catch { /* the question goes ahead */ }
  process.exit(0);
});
