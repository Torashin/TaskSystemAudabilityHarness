// SessionStart hook (lean profile). One line of context so a new session can pick up the work
// without reading the board: this session's open tasks, or else what the last finished task left
// over, then any task open in another session, which this session must leave alone. With a queue
// item left (task_list/queue/), a session that runs the queue or holds an item gets the queue's
// current state in at most 1,024 bytes (board-context.js recovery), since a compaction summary can
// drop what the owner said. Other sessions check live status because the queue can change before they join.
// Prints nothing with no board, outside a git repository, or on an internal error.
const { readText, section, title, openHere, openElsewhere, lastDone, boardOf } = require('../../task-system/lean-board.js');
const { stateLine } = require('../../task-system/queue.js');
const context = require('../../task-system/board-context.js');

let d = '';
process.stdin.on('data', c => d += c);
process.stdin.on('end', () => {
  try {
    const inp = JSON.parse(d || '{}');
    const cwd = inp.cwd || process.cwd(), session = inp.session_id || '';
    const open = openHere(cwd, session);
    const done = !open.length && lastDone(cwd);
    const left = done && section(readText(done.path), 'Left over');
    const notes = [];
    for (const task of open) notes.push('Open task ' + task.id + ' "' + title(task.text) + '" (' + task.folder + '/' + task.file + ').');
    if (open.length) notes.push(open.length === 1 ? 'Run task.js finish when it is done.' : 'Use task.js finish --task <id> for the task you completed.');
    if (left && !/^none\.?$/i.test(left)) notes.push('Last finished task ' + done.id + ' "' + title(readText(done.path)) + '" left over: ' + left.replace(/\s+/g, ' '));
    const others = openElsewhere(cwd, session).map(t => t.id + ' "' + title(t.text) + '"');
    if (others.length) notes.push('Open in another session, so do not finish or change: ' + others.join(', ') + '. If the user says that session has ended, task.js adopt <id> moves the task to this session.');
    const board = context.enabled && boardOf(cwd);
    const state = board && context.isReader(board, session) ? context.attach(board, session) : { text: '', commit() {} };
    const queue = board && !state.text ? stateLine(board) : '';
    if (queue) notes.push(queue);
    if (inp.source === 'compact' && open.length) notes.push('The conversation was just compacted. Read the record for the task you are working on.');
    const text = notes.join(' ') + (state.text ? (notes.length ? '\n\n' : '') + state.text : '');
    if (text) process.stdout.write(JSON.stringify({ hookSpecificOutput: { hookEventName: 'SessionStart', additionalContext: text } }), error => { if (!error) state.commit(); });
  } catch { /* no note */ }
  process.exitCode = 0;
});
