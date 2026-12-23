// PreToolUse and UserPromptSubmit hook: tells a session that runs the queue or holds an item what the
// owner changed on the board since this session last read it (task-system/board-context.js). The
// facts count as given only once the note is written. Prints nothing for any other session, when
// nothing changed, outside a git repository, or on an internal error. It also carries the chat-length
// note (task-system/chat-length.js) to every session, which saves starting a second process.
const { boardOf } = require('../../task-system/lean-board.js');
const context = require('../../task-system/board-context.js');
const chatLength = require('../../task-system/chat-length.js');

let d = '';
process.stdin.on('data', c => d += c);
process.stdin.on('end', () => {
  let inp, length = '', note = { text: '', commit() {} };
  try { inp = JSON.parse(d || '{}'); } catch { return; }
  try { length = chatLength.note(inp); } catch { /* no length */ }
  try {
    const board = context.enabled && boardOf(inp.cwd || process.cwd());
    if (board) note = context.changes(board, inp.session_id || '');
  } catch { /* no note */ }
  const text = [note.text, length].filter(Boolean).join('\n\n');
  if (text) process.stdout.write(JSON.stringify({ hookSpecificOutput: { hookEventName: inp.hook_event_name || 'PreToolUse', additionalContext: text } }), error => { if (!error && note.text) note.commit(); });
});
