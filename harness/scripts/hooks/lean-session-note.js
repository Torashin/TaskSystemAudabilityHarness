// Refresh the queue page for a fresh session. An explicit resume can recover the session's tasks.
const { title, openHere, openElsewhere, boardOf } = require('../../task-system/lean-board.js');
const { startup, stateLine } = require('../../task-system/queue.js');
const context = require('../../task-system/board-context.js');
const rules = require('../../task-system/rules.js');
const modes = require('../../task-system/modes.js');
const chatLength = require('../../task-system/chat-length.js');

let d = '';
process.stdin.on('data', c => d += c);
process.stdin.on('end', () => {
  try {
    const inp = JSON.parse(d || '{}');
    const cwd = inp.cwd || process.cwd(), session = inp.session_id || '';
    const board = boardOf(cwd);
    if (inp.source === 'startup' || inp.source === 'clear') {
      if (board) startup(board, session);
      rules.forget(session);
      const text = [board && context.enabled && stateLine(board), modes.text(modes.read(session))].filter(Boolean).join('\n\n');
      if (text) process.stdout.write(JSON.stringify({ hookSpecificOutput: { hookEventName: 'SessionStart', additionalContext: text } }));
      return;
    }
    const open = openHere(cwd, session);
    const notes = [];
    for (const task of open) notes.push('Open task ' + task.id + ' "' + title(task.text) + '" (' + task.folder + '/' + task.file + ').');
    if (open.length) notes.push(open.length === 1 ? 'Run task.js finish when it is done.' : 'Use task.js finish --task <id> for the task you completed.');
    const others = openElsewhere(cwd, session).map(t => t.id + ' "' + title(t.text) + '"');
    if (others.length) notes.push('Open in another session, so do not finish or change: ' + others.join(', ') + '. If the user says that session has ended, task.js adopt <id> moves the task to this session.');
    const state = board && context.enabled && context.isReader(board, session) ? context.attach(board, session) : { text: '', commit() {} };
    const queue = board && context.enabled && !state.text ? stateLine(board) : '';
    if (queue) notes.push(queue);
    const shorter = inp.source === 'compact' ? chatLength.compacted(session) : '';
    if (shorter || (inp.source === 'compact' && open.length)) notes.push('The conversation was just compacted' + shorter + '.' + (open.length ? ' Read the record for the task you are working on.' : ''));
    // Compaction can summarise the rules away. With no task open, the next begin or code edit gives them again.
    const given = inp.source === 'compact' ? rules.shown(session) : [];
    if (given.length) rules.forget(session);
    const again = open.length ? rules.take(session, given) : '';
    const kept = inp.source === 'compact' ? modes.text(modes.read(session)) : '';
    const text = (kept ? kept + '\n\n' : '') + notes.join(' ') + (state.text ? (notes.length ? '\n\n' : '') + state.text : '') + (again ? '\n\n' + again : '');
    if (text) process.stdout.write(JSON.stringify({ hookSpecificOutput: { hookEventName: 'SessionStart', additionalContext: text } }), error => { if (!error) state.commit(); });
  } catch { /* no note */ }
  process.exitCode = 0;
});
