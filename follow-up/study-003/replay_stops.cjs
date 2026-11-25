'use strict';
// Replays recorded Stop events through two harness copies and counts the turns each would refuse.
// The hook log says, for every turn end, whether the stop gate saw an open task; a refused turn end
// does not name the task, so it takes the id from the next give-up in the same session (they
// alternate under the old rule). Each copy runs in its own throwaway repository and keeps its own
// state/ folder, so the live hook log is only read.
//   node replay_stops.cjs --log <hook-runs.jsonl> --old <harness copy> --new <harness copy> --session <id> [--session <id> ...]
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { spawnSync } = require('node:child_process');

function args(argv) {
  const a = { session: [] };
  for (let i = 0; i < argv.length; i += 2) {
    const key = argv[i].replace(/^--/, '');
    if (key === 'session') a.session.push(argv[i + 1]); else a[key] = argv[i + 1];
  }
  return a;
}

/** Each session's turn ends in order: the open task's id, or '' when the stop gate passed. */
function stopsFrom(logText, sessions) {
  const bySession = new Map(sessions.map(s => [s, []]));
  for (const line of logText.split('\n')) {
    if (!line.includes('"Stop"')) continue;
    const e = JSON.parse(line);
    const list = bySession.get(e.session);
    const gate = (e.hooks || []).find(h => h.id === 'lean-stop-gate');
    if (!list || e.event !== 'Stop' || !gate) continue;
    list.push({ refusedByGate: gate.status !== 0, logged: Boolean(e.blocked), id:(String(e.missing || '').match(/Task (\S+) is still open/) || [])[1] || '' });
  }
  for (const list of bySession.values()) {
    list.forEach((stop, i) => {
      if (!stop.refusedByGate || stop.id) return;
      const later = list.slice(i + 1).find(s => s.id || !s.refusedByGate);
      const earlier = list.slice(0, i).reverse().find(s => s.id);
      stop.id = later?.id || earlier?.id || 'unknown';
    });
  }
  return bySession;
}

function replay(copy, session, stops) {
  const repo = fs.mkdtempSync(path.join(os.tmpdir(), 'replay-stops-'));
  const git = (...a) => spawnSync('git', a, { cwd: repo, windowsHide: true });
  git('init', '-q'); git('-c', 'user.name=r', '-c', 'user.email=r@example.invalid', 'commit', '-q', '--allow-empty', '-m', 'base');
  const open = path.join(repo, 'task_list', 'open');
  fs.mkdirSync(open, { recursive: true });
  const id = 'replay-' + session + '-' + path.basename(copy);
  let refused = 0;
  for (const stop of stops) {
    for (const f of fs.readdirSync(open)) fs.rmSync(path.join(open, f));
    if (stop.refusedByGate) fs.writeFileSync(path.join(open, stop.id + '_t.md'), '---\nid: "' + stop.id + '"\nstatus: in_progress\nsession: ' + id + '\nfiles:\n  - a.js\n---\n# t\n');
    const r = spawnSync(process.execPath, [path.join(copy, 'tools', 'dispatch.cjs'), 'claude', 'Stop'], { input: JSON.stringify({ cwd: repo, session_id: id }), encoding: 'utf8', windowsHide: true });
    if (r.status === 2) refused++;
  }
  fs.rmSync(repo, { recursive: true, force: true });
  return refused;
}

if (require.main === module) {
  const a = args(process.argv.slice(2));
  const stops = stopsFrom(fs.readFileSync(a.log, 'utf8'), a.session);
  const rows = [...stops].map(([session, list]) => ({
    session,
    turnEnds: list.length,
    turnEndsWithTaskOpen: list.filter(s => s.refusedByGate).length,
    distinctTasks: new Set(list.filter(s => s.refusedByGate).map(s => s.id)).size,
    refusedLogged: list.filter(s => s.logged).length,
    refusedOld: replay(path.resolve(a.old), session, list),
    refusedNew: replay(path.resolve(a.new), session, list),
  }));
  console.log(JSON.stringify(rows, null, 2));
}
module.exports = { stopsFrom };
