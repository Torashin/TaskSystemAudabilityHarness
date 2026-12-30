"use strict";
// Modes the user turns on for a chat.
// A mode's rules live in core/rules/mode-<name>.md and are given only while it is on.
const fs = require("node:fs");
const path = require("node:path");
const { createHash } = require("node:crypto");

const HARNESS = path.resolve(__dirname, "..");
const NAMES = ["fast", "cheap", "traceable"];
const OPPOSITE = { fast: "cheap", cheap: "fast" };

const stateFile = session => path.join(HARNESS, "state", "modes", session ? createHash("sha256").update(session).digest("hex") : "default");
function read(session) {
  for (const file of [stateFile(session), stateFile("")]) {
    try { return fs.readFileSync(file, "utf8").split("\n").filter(m => NAMES.includes(m)); } catch { /* not set here */ }
  }
  return [];
}
const text = modes => modes.map(m => fs.readFileSync(path.join(HARNESS, "core", "rules", "mode-" + m + ".md"), "utf8").replace(/\r\n/g, "\n").trim()).join("\n\n");

/** Applies words such as "fast", "fast off" or "normal". Returns the modes now on, or null for a word it does not know. */
function change(session, words) {
  let on = read(session);
  for (let i = 0; i < words.length; i++) {
    const word = words[i], off = words[i + 1] === "off";
    if (word === "normal") { on = []; continue; }
    if (!NAMES.includes(word)) return null;
    on = on.filter(m => m !== word && (off || m !== OPPOSITE[word]));
    if (off) i++; else on.push(word);
  }
  fs.mkdirSync(path.dirname(stateFile(session)), { recursive: true });
  fs.writeFileSync(stateFile(session), on.join("\n"));
  return on;
}

module.exports = { NAMES, read, text, change, stateFile };
