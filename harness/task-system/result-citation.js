"use strict";
// A research item that waits on another item's result may start only when that result is committed and
// cited: the last commit holds the results file (queue.js proof) and also the results.jsonl row naming it,
// so a reader of the commit finds the citation and not only the bytes. GPT research workers started
// dependent runs before the earlier result reached Git.
const path = require("node:path");
const { spawnSync } = require("node:child_process");

function resultIdentity(root, relativePath, bytes, requireCommit) {
  const options = { cwd: root, encoding: "utf8", windowsHide: true };
  let ignored = false;
  if (!requireCommit) {
    const check = spawnSync("git", ["check-ignore", "-q", "--", relativePath], options);
    if (check.status !== 0 && check.status !== 1) return { blob: null };
    ignored = check.status === 0;
  }
  const hash = spawnSync("git", ["hash-object", "--path=" + relativePath, "--stdin"], { ...options, input: bytes });
  if (hash.status !== 0) return { blob: null };
  const id = hash.stdout.trim();
  // A private result uses its working SHA until someone publishes it through Git's filters.
  return ignored ? { blob: null, localBlob: id } : { blob: id };
}

function citedAtHead(root, taskRoot, expected) {
  const ledger = path.relative(root, path.join(taskRoot, "results.jsonl")).replace(/\\/g, "/");
  const r = spawnSync("git", ["show", "HEAD:" + ledger], { cwd: root, stdio: ["ignore", "pipe", "pipe"], encoding: "utf8", windowsHide: true, maxBuffer: Infinity });
  if (r.status !== 0) return false;
  return r.stdout.split(/\r?\n/).some(line => {
    try {
      const row = JSON.parse(line);
      return !row.captured && row.item === expected.item && row.task === expected.task && row.verdict === expected.verdict
        && row.result?.path === expected.result.path && row.result.sha256 === expected.result.sha256
        && row.result.blob === expected.result.blob && row.result.localBlob === expected.result.localBlob;
    } catch { return false; }
  });
}

module.exports = { citedAtHead, resultIdentity };
