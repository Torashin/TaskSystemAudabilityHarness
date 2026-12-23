'use strict';
// The chat-length note reaches a session through the board hook: once at each limit, again when
// compaction takes the chat back below one, never to a sub-agent.
// Run: node --test task-system/tests/test_chat_length.js
const test = require('node:test'), assert = require('node:assert/strict');
const fs = require('node:fs'), os = require('node:os'), path = require('node:path');
const { spawnSync } = require('node:child_process');
const { randomUUID } = require('node:crypto');
const { stateFile } = require('../chat-length.js');
const HOOK = path.resolve(__dirname, '../../scripts/hooks/board-changes.js'), START = path.resolve(__dirname, '../../scripts/hooks/lean-session-note.js');

function chat(t) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'chat-length-')), file = path.join(dir, 'chat.jsonl'), session = randomUUID();
  t.after(() => { fs.rmSync(dir, { recursive: true, force: true }); fs.rmSync(stateFile(session), { force: true }); });
  const add = entry => fs.appendFileSync(file, JSON.stringify(entry) + '\n');
  return {
    add, file,
    reply: (tokens, more = {}) => add({ type: 'assistant', message: { usage: { input_tokens: 2, cache_creation_input_tokens: 998, cache_read_input_tokens: tokens - 1000, output_tokens: 0 } }, ...more }),
    note(more = {}, hook = HOOK) {
      const r = spawnSync(process.execPath, [hook], { input: JSON.stringify({ cwd: dir, session_id: session, transcript_path: file, hook_event_name: 'PreToolUse', ...more }), encoding: 'utf8', windowsHide: true });
      assert.equal(r.status, 0, r.stderr);
      return r.stdout ? JSON.parse(r.stdout).hookSpecificOutput.additionalContext : '';
    },
  };
}

test('the length is given once at each limit, and again after compaction shortens the chat', t => {
  const c = chat(t);
  assert.equal(c.note(), '', 'no transcript yet');
  c.reply(90000); assert.equal(c.note(), '');
  c.reply(120400); assert.match(c.note(), /^This chat is now about 120,000 tokens long\./);
  c.reply(150000); assert.equal(c.note(), '');
  c.reply(230000);
  c.reply(5000, { isSidechain: true });
  assert.equal(c.note({ agent_id: 'a1' }), '', 'a sub-agent is not told the chat\'s length');
  assert.match(c.note(), /about 230,000 tokens/);
  c.add({ type: 'system', subtype: 'compact_boundary' }); assert.equal(c.note(), '', 'no reply since compaction');
  c.reply(40000); assert.match(c.note(), /about 40,000 tokens/);
});

test('compaction tells a long chat at once that it is short, and the exact length follows only if it is not', t => {
  const c = chat(t), compact = () => { c.add({ type: 'system', subtype: 'compact_boundary' }); return c.note({ source: 'compact' }, START); };
  assert.equal(compact(), '', 'a chat never told it was long');
  c.reply(230000); c.note();
  assert.match(compact(), /^The conversation was just compacted, so this chat is now under about 100,000 tokens long\. See Helpers/);
  c.reply(70000); assert.equal(c.note(), '', 'already told');
  c.reply(230000); c.note(); compact();
  c.reply(102000); assert.match(c.note(), /about 102,000 tokens/);
});

test('a transcript longer than the part that is read still gives the length', t => {
  const c = chat(t);
  fs.writeFileSync(c.file, 'x'.repeat(3 * 1024 * 1024) + '\n');
  c.reply(210000);
  assert.match(c.note(), /about 210,000 tokens/);
});
