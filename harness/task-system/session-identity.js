"use strict";
const fs = require("node:fs");
const path = require("node:path");
const { createHash } = require("node:crypto");

const codexId = env => env.CODEX_SESSION_ID || env.CODEX_THREAD_ID;
function binding(codex, claude) {
  const pair = createHash("sha256").update(JSON.stringify([codex, claude])).digest("hex");
  return path.join(fs.realpathSync.native(__dirname), "../state/nested-sessions", pair);
}

// The hook payload identifies the native caller. A child shell can inherit both clients' IDs.
function bindSession(provider, id, env = process.env) {
  const codex = provider === "codex" ? id : codexId(env);
  const claude = provider === "claude" ? id : env.CLAUDE_CODE_SESSION_ID;
  if (!codex || !claude || codex === claude) return;
  const file = binding(codex, claude);
  if (provider === "claude") {
    fs.mkdirSync(path.dirname(file), { recursive: true });
    fs.closeSync(fs.openSync(file, "a"));
  } else fs.rmSync(file, { force: true });
}

function sessionId(env = process.env) {
  const codex = codexId(env), claude = env.CLAUDE_CODE_SESSION_ID;
  if (codex && claude && fs.existsSync(binding(codex, claude))) return claude;
  return codex || claude || "";
}

module.exports = { bindSession, sessionId };
