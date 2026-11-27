'use strict';
const fs = require('node:fs');
const path = require('node:path');
const { createHash } = require('node:crypto');
const { parseArgs } = require('node:util');
const { writeAtomic } = require('../harness/task-system/session-page.js');

const digest = text => createHash('sha256').update(text).digest('hex');
function issues(text) {
  const report = text.replace(/^\uFEFF/, '').replace(/\r\n/g, '\n');
  const headings = [...report.matchAll(/^##[ \t]+(\d+)\.[ \t]+(.+)$/gm)];
  return headings.flatMap((heading, i) => {
    const body = report.slice(heading.index + heading[0].length, headings[i + 1]?.index).trim();
    return body ? [{ id: heading[1], title: heading[2].trim(), body }] : [];
  });
}
function seen(file) {
  try { return JSON.parse(fs.readFileSync(file, 'utf8')); }
  catch (error) { if (error.code === 'ENOENT') return null; throw error; }
}

function scan(report, inbox, through = Infinity) {
  const entries = issues(fs.readFileSync(report, 'utf8'));
  const state = path.join(inbox, '.seen-' + digest(path.resolve(report)).slice(0, 12) + '.json');
  const prior = seen(state), next = {}, files = [];
  for (const { id, title, body } of entries) {
    const revision = digest(title + '\n' + body);
    next[id] = revision;
    if (prior ? prior[id] === revision : Number(id) <= through) continue;
    const name = title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 48);
    const file = path.join(inbox, id + '-' + name + '-' + revision.slice(0, 12) + '.md');
    const useCase = [
      '# ' + id + '. ' + title, '', 'Report: ' + path.resolve(report),
      '', '## Use case', '', body,
      '', '## Regression check', '',
      'Recreate the reported behavior on a scratch board. Add a check for the expected behavior and run it on the base revision.',
      'Review the failing check and the smallest patch. Run the check again after the patch, then run the coding and queue smoke tests.',
      '',
    ].join('\n');
    try {
      fs.mkdirSync(inbox, { recursive: true });
      fs.writeFileSync(file, useCase, { flag: 'wx' });
      files.push(file);
    } catch (error) { if (error.code !== 'EEXIST') throw error; }
  }
  if (JSON.stringify(prior) !== JSON.stringify(next)) writeAtomic(state, JSON.stringify(next) + '\n');
  return { count: entries.length, files };
}

function main() {
  const { values, positionals } = parseArgs({
    allowPositionals: true,
    options: { once: { type: 'boolean' }, inbox: { type: 'string' }, after: { type: 'string' } },
  });
  if (positionals.length !== 1 || (values.after !== undefined && !/^\d+$/.test(values.after))) {
    throw new Error('Usage: node tools/watch-harness-bugs.cjs <HARNESS_BUGS.md> [--once] [--after <reviewed issue number>] [--inbox <folder>]');
  }
  const report = path.resolve(positionals[0]);
  const inbox = path.resolve(values.inbox || path.join(__dirname, '..', 'private', 'harness-bug-inbox'));
  const refresh = () => {
    const result = scan(report, inbox, values.after === undefined ? Infinity : Number(values.after));
    for (const file of result.files) console.log('New regression use case: ' + file);
    return result;
  };
  const { count } = refresh();
  if (values.once) {
    console.log('Checked ' + count + ' report entries.');
    return;
  }
  console.log('Watching ' + count + ' report entries in ' + report);
  // An atomic save can replace the file before a file watcher has taken its initial stat.
  setInterval(() => {
    try { refresh(); }
    catch (error) { if (error.code !== 'ENOENT') console.error(error.message); }
  }, 1000);
}

if (require.main === module) {
  try { main(); }
  catch (error) { console.error(error.message); process.exitCode = 1; }
}
module.exports = { scan };
