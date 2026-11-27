// PreToolUse and UserPromptSubmit hook: tells a session that runs the queue or holds an item what the
// owner changed on the board since this session last read it (task-system/board-context.js). The
// facts count as given only once the note is written. Prints nothing for any other session, when
// nothing changed, outside a git repository, or on an internal error.
const { boardOf } = require('../../task-system/lean-board.js');
const context = require('../../task-system/board-context.js');

let d = '';
process.stdin.on('data', c => d += c);
process.stdin.on('end', () => {
  if (!context.enabled) return;
  try {
    const inp = JSON.parse(d || '{}'), board = boardOf(inp.cwd || process.cwd());
    const note = board ? context.changes(board, inp.session_id || '') : { text: '' };
    if (note.text) process.stdout.write(JSON.stringify({ hookSpecificOutput: { hookEventName: inp.hook_event_name || 'PreToolUse', additionalContext: note.text } }), error => { if (!error) note.commit(); });
  } catch { /* no note */ }
});
