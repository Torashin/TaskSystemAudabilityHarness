// Stop hook (lean profile). If this session has an open task, refuse once with one line naming
// the command that finishes it. The dispatcher allows the next stop and logs it (STOP_REFUSAL_LIMIT).
// Another session's open task is that session's to finish, so it never refuses this stop.
// In queue mode (queue.js inQueue) the owner is away, so a turn that ends on a question stalls the
// queue: the refusal says so, and with no task open it refuses once while an item is ready. The
// reason names the item, so the dispatcher refuses once per item. An owner's cancellation of the
// open task's item leads the refusal.
// Quiet with no open task and outside a git repository. Fails open on an internal error.
const { openHere, boardOf } = require('../../task-system/lean-board.js');
const { items, blocker, inQueue, cancelNote, AWAY } = require('../../task-system/queue.js');

let d = '';
process.stdin.on('data', c => d += c);
process.stdin.on('end', () => {
  try {
    const inp = JSON.parse(d || '{}');
    const cwd = inp.cwd || process.cwd(), session = inp.session_id || '';
    const open = openHere(cwd, session);
    const board = boardOf(cwd), queued = Boolean(board) && inQueue(board, session);
    if (open.length > 1) {
      const cancelled = open.map(task => cancelNote(board, task.text)).filter(Boolean);
      console.error('[Hook] ' + [...cancelled, 'Tasks ' + open.map(task => task.id).join(', ') + ' are still open. Run task.js finish --task <id> --checked "<command> -> <result>" for the task you completed.', ...(queued ? [AWAY] : [])].join(' '));
      process.exit(2);
    }
    const [task] = open;
    if (task) {
      const cancel = board ? cancelNote(board, task.text) : '';
      console.error('[Hook] ' + (cancel ? cancel + ' ' : '') + 'Task ' + task.id + ' is still open. Run: node "$HOME/.claude/task-system/task.js" finish --checked "<command> -> <result>" --left "<what is left, or none>". Or, if a later session will carry on, leave it open: that session runs task.js adopt ' + task.id + '.' + (queued ? ' ' + AWAY : ''));
      process.exit(2);
    }
    const all = queued ? items(board) : [];
    const ready = all.find(i => !blocker(i, all));
    if (!ready) { console.log(d); process.exit(0); }
    console.error('[Hook] Item ' + ready.id + ' is ready. ' + AWAY + ' Then run: node "$HOME/.claude/task-system/task.js" next. If the owner told you to stop, stop again.');
    process.exit(2);
  } catch { console.log(d); process.exit(0); }
});
