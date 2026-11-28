"use strict";
const fs = require("node:fs");
const path = require("node:path");
const { createHash } = require("node:crypto");
const { journal, journalText, sessionId } = require("./lean-board.js");
const { withBoardLock } = require("./queue-claim.js");
const { writeAtomic } = require("./session-page.js");

const stateFile = root => path.join(root, "queue", "STATE");
const signature = hold => createHash("sha256").update(hold).digest("hex");

/** The last queue command that produced the current hold or removed STATE. */
function holdChangedBy(root) {
  return withBoardLock(root, "queue-hold", () => {
    const receipt = [...journalText(root).matchAll(/ queue-state (\S+) ([\da-f]{64})\r?$/gm)].at(-1);
    const hold = readHold(root);
    return receipt && (hold || !fs.existsSync(stateFile(root))) && receipt[2] === signature(hold) ? receipt[1] : "";
  });
}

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
      if (state !== held) {
        writeAtomic(stateFile(root), state + "\n");
        journal(root, "queue-state " + (sessionId() || "-") + " " + signature(state));
      }
      return "Queue " + state + ". Existing work may finish. New claims wait for the owner's release.";
    }
    if (held) {
      fs.unlinkSync(stateFile(root));
      journal(root, "queue-state " + (sessionId() || "-") + " " + signature(""));
    }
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

module.exports = { stateFile, readHold, setHold, holdChangedBy, whileRunning };
