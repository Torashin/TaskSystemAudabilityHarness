'use strict';
// New duplicate blocks: a window of 6 normalised, meaningful added lines of which the touched files
// hold more copies after the change than before, and at least two. Consecutive duplicate windows form
// one block, so a 10-line block pasted twice counts once. Based on the Study 2 debt measure
// (follow-up/study-002/measures/debt.cjs), plus copies of code that already existed.
const crypto = require('node:crypto');

const BLOCK = 6;
const PUNCTUATION_ONLY = /^[\s{}()[\];,:]*$/;
const normalise = line => line.trim().replace(/\s+/g, ' ');
const meaningful = line => !PUNCTUATION_ONLY.test(line);
const hash = text => crypto.createHash('sha1').update(text).digest('hex');
const windows = lines => Array.from({ length: Math.max(0, lines.length - BLOCK + 1) }, (_, i) => hash(lines.slice(i, i + BLOCK).join('\n')));
const clean = lines => lines.map(normalise).filter(meaningful);

const tally = texts => {
  const m = new Map();
  for (const text of texts) for (const key of windows(clean(String(text || '').split('\n')))) m.set(key, (m.get(key) || 0) + 1);
  return m;
};

/** files: [{ path, before: text before the change, after: text after it, addedRuns: [[added line, ...], ...] }].
 *  A window is a new duplicate only for the copies the change adds: copies after minus copies before
 *  (at least one). Code moved within the touched files keeps its count and is not refused (an extracted
 *  function was, in FYLD task 316 and in this repository's task 19); a paste still adds a copy. */
function newDuplicateBlocks(files) {
  const before = tally(files.map(f => f.before)), after = tally(files.map(f => f.after));
  const extra = new Map([...after].map(([key, n]) => [key, n - Math.max(before.get(key) || 0, 1)]));
  const found = { count: 0, examples: [] };
  for (const file of files) {
    file.addedRuns.forEach(run => {
      const lines = clean(run);
      let inBlock = false;
      windows(lines).forEach((key, pos) => {
        const repeated = (extra.get(key) || 0) > 0;
        if (repeated) extra.set(key, extra.get(key) - 1);
        if (repeated && !inBlock) {
          found.count++;
          if (found.examples.length < 3) found.examples.push({ file: file.path, firstLine: lines[pos].slice(0, 80) });
        }
        inBlock = repeated;
      });
    });
  }
  return found;
}

module.exports = { newDuplicateBlocks, BLOCK, clean, windows };
