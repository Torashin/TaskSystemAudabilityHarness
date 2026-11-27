"use strict";
const fs = require("node:fs");
const path = require("node:path");
const { withBoardLock } = require("./queue-claim.js");
const { writeAtomic } = require("./session-page.js");

const stateFile = root => path.join(root, "queue", "STATE");

function readHold(root) {
  try {
    const state = fs.readFileSync(stateFile(root), "utf8").trim();
    // Older boards record an owner pause as "planned: paused for the owner review (...)".
    return state.match(/^(?:planned:[ \t]*)?(paused\b[^\r\n]*)/i)?.[1] || "";
  } catch (error) {
    if (error.code === "ENOENT") return "";
    throw error;
  }
}

function setHold(root, pause, reason) {
  return withBoardLock(root, "queue-hold", () => {
    const held = readHold(root);
    if (pause) {
      const state = reason ? "paused: " + reason.replace(/\s+/g, " ").trim() : held || "paused: waiting for the owner's release";
      if (state !== held) writeAtomic(stateFile(root), state + "\n");
      return "Queue " + state + ". Existing work may finish. New claims wait for the owner's release.";
    }
    if (held) fs.unlinkSync(stateFile(root));
    return held ? "Queue released." : "The queue has no board-wide pause.";
  });
}

/** Once a pause is acknowledged, no begin or implicit finish may acquire a new claim. */
function whileRunning(root, action) {
  return withBoardLock(root, "queue-hold", () => {
    const held = readHold(root);
    if (held) throw new Error("Queue " + held + ". Wait for the owner's release.");
    return action();
  });
}

module.exports = { readHold, setHold, whileRunning };
