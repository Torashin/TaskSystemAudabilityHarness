'use strict';
// The frozen walk records a legacy field. The board, hooks and walk must agree on the native GPT thread.
const thread = process.env.CODEX_THREAD_ID;
if (!thread) throw new Error('The research fixture requires a native Codex thread ID');
process.env.CLAUDE_CODE_SESSION_ID = thread;
process.env.CODEX_SESSION_ID = thread;
