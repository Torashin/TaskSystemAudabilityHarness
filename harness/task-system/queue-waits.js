"use strict";

const ownerWait = /^owner(?:\s*:\s*|\s+|$)/i;
const dependency = /^[a-z0-9][a-z0-9._-]*(?:\s*:\s*[a-z0-9_-]+)?$/i;
const waitText = value => value.replace(/\\,/g, ",");

function waitEntries(value) {
  const entries = [];
  for (const part of value.split(/(?<!\\),/)) {
    const word = part.trim();
    if (!word) continue;
    // A legacy bare ID following an owner clause is still a prerequisite.
    if (ownerWait.test(entries.at(-1) || "") && !ownerWait.test(word) && !dependency.test(word)) {
      entries[entries.length - 1] += "," + part.trimEnd();
    } else entries.push(word);
  }
  return entries;
}

module.exports = { ownerWait, waitText, waitEntries };
