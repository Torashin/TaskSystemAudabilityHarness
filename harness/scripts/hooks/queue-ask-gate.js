// PreToolUse hook for AskUserQuestion (lean profile). In queue mode (queue.js inQueue: this session
// took a queue item) the question would wait for an owner who is away, and the queue stops until they
// return. Refuses it and says what to do instead. Every other session asks as before.
// Fails open on an internal error.
const { boardOf } = require('../../task-system/lean-board.js');
const { inQueue, AWAY } = require('../../task-system/queue.js');

let d = '';
process.stdin.on('data', c => d += c);
process.stdin.on('end', () => {
  try {
    const inp = JSON.parse(d || '{}');
    const board = boardOf(inp.cwd || process.cwd());
    if (board && inQueue(board, inp.session_id || '')) {
      console.error('[Hook] ' + AWAY + ' If the item cannot go on without the owner, finish it with --verdict inconclusive and the question in --left, then run task.js next.');
      process.exit(2);
    }
  } catch { /* the question goes ahead */ }
  process.exit(0);
});
