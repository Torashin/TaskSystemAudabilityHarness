'use strict';
// A Mermaid Gantt chart of Study 3b runs, one section per run, on a shared clock from each run's
// start: every item from begin to finish (red when failed or inconclusive), the owner's messages,
// the runner's nudges and the main session's compactions.
//   node timeline.cjs <run folder> [<run folder> ...]
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { records, journal, verdicts } = require('./grade2.cjs');

const at = text => new Date(String(text).replace(' ', 'T'));
const clock = ms => new Date(Math.max(0, ms)).toISOString().slice(11, 19);

/** ISO times of the main session's compactions, from its transcript. */
function compactions(session) {
  const projects = path.join(os.homedir(), '.claude', 'projects');
  for (const dir of fs.readdirSync(projects)) {
    const file = path.join(projects, dir, session + '.jsonl');
    if (fs.existsSync(file)) return fs.readFileSync(file, 'utf8').split('\n').filter(l => l.includes('"compact_boundary"')).map(l => JSON.parse(l).timestamp);
  }
  return [];
}

function section(dir) {
  const run = JSON.parse(fs.readFileSync(path.join(dir, 'run.json'), 'utf8')), repo = path.join(dir, 'repo');
  const start = at(run.started), since = t => clock(at(t) - start);
  const recs = records(repo), j = journal(repo), v = verdicts(repo, run.arm);
  const id = path.basename(dir).replace(/[^A-Za-z0-9]/g, '');
  const lines = ['  section ' + path.basename(dir)];
  for (const r of recs.filter(x => x.item)) {
    const b = j.find(e => e.verb === 'begin' && e.id === r.id), f = j.find(e => e.verb === 'finish' && e.id === r.id);
    if (!b) continue;
    const tag = ['failed', 'inconclusive'].includes(v[r.item]) ? 'crit, ' : '';
    lines.push('  ' + r.item + ' ' + (v[r.item] || 'open') + ' :' + tag + id + r.id + ', ' + since(b.time) + ', ' + (f ? since(f.time) : clock(at(run.ended) - start)));
  }
  run.messages.forEach((m, n) => lines.push('  owner message ' + (n + 1) + ' :milestone, ' + id + 'm' + n + ', ' + since(m.sentLocal) + ', 1s'));
  run.nudges.forEach((m, n) => lines.push('  nudge ' + (n + 1) + ' :milestone, crit, ' + id + 'n' + n + ', ' + since(m.sentLocal) + ', 1s'));
  compactions(run.session).forEach((t, n) => lines.push('  compaction ' + (n + 1) + ' :milestone, ' + id + 'c' + n + ', ' + clock(new Date(t) - start) + ', 1s'));
  lines.push('  end of run :milestone, ' + id + 'end, ' + clock(at(run.ended) - start) + ', 1s');
  return lines.join('\n');
}

if (require.main === module) {
  console.log(['gantt', '  dateFormat HH:mm:ss', '  axisFormat %H:%M', ...process.argv.slice(2).map(d => section(path.resolve(d)))].join('\n'));
}
module.exports = { section };
