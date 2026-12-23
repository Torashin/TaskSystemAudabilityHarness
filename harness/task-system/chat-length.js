"use strict";
// Which helper is cheapest depends on the chat's length (core/AGENTS.md, Helpers), and a chat does not
// think to estimate it. This gives the length when it passes one of the rule's limits, either way.
const fs = require("node:fs");
const path = require("node:path");
const { createHash } = require("node:crypto");

const LIMITS = [100000, 200000], TAIL = 1024 * 1024;
const stateFile = session => path.join(__dirname, "..", "state", "chat-length", createHash("sha256").update(session).digest("hex"));

/** Tokens in the chat at its last reply, or 0 when the transcript's end does not say. */
function lengthOf(transcript) {
  const fd = fs.openSync(transcript, "r");
  let lines;
  try {
    const size = fs.fstatSync(fd).size, tail = Buffer.alloc(Math.min(size, TAIL));
    fs.readSync(fd, tail, 0, tail.length, size - tail.length);
    lines = tail.toString("utf8").split("\n");
  } finally { fs.closeSync(fd); }
  for (const line of lines.reverse()) {
    let entry;
    try { entry = JSON.parse(line); } catch { continue; } // the tail can start mid-line
    if (entry.subtype === "compact_boundary") return 0; // no reply since, so the length is not known yet
    const u = entry.type === "assistant" && !entry.isSidechain && entry.message?.usage;
    if (u) return (u.input_tokens || 0) + (u.cache_read_input_tokens || 0) + (u.cache_creation_input_tokens || 0) + (u.output_tokens || 0);
  }
  return 0;
}

/** The note for this hook call, "" when the chat is between the same limits as last time. */
function note(input) {
  if (!input.transcript_path || !input.session_id || input.agent_id) return "";
  const length = lengthOf(input.transcript_path);
  if (!length) return "";
  const file = stateFile(input.session_id), band = String(LIMITS.filter(n => length > n).length);
  let last = "0";
  try { last = fs.readFileSync(file, "utf8"); } catch { /* first note */ }
  if (band === last) return "";
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, band);
  return "This chat is now about " + (Math.round(length / 1000) * 1000).toLocaleString("en-GB") + " tokens long. See Helpers for who does a bulky job at this length.";
}

/** Words for the note after a compaction. The exact length is only known after the next reply. */
function compacted(session) {
  const file = stateFile(session);
  if (!fs.existsSync(file) || fs.readFileSync(file, "utf8") === "0") return ""; // it was never told it was long
  fs.writeFileSync(file, "0");
  return ", so this chat is now under about 100,000 tokens long. See Helpers for who does a bulky job at this length";
}

module.exports = { note, compacted, stateFile };
