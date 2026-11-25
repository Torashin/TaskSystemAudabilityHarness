'use strict';
// Study 3b: one end-to-end run of the longer queue (items2.json) with the owner steering it. The
// session reads streamed input, so the runner sends the owner's messages when the queue reaches set
// points (after 3, 5 and 6 items are done), as the owner would type them into a live session.
// Arms:
//   markdown  today's way: QUEUE.md, QUEUE_DONE.md and a SESSION.md page the model keeps
//   single    one session: task.js next, begin --from, finish --verdict --summary; RULES.md; page by task.js
//   fresh     a dispatcher session: task.js next --brief, one fresh subagent per item; the same files
// CLAUDE_CODE_AUTO_COMPACT_WINDOW forces compaction early, as a day-long lane would hit it. If the
// session ends its turn before the queue is done and stays quiet (4 minutes, or 15 with a task open),
// the runner sends "carry on" (counted as a nudge; at most 2), as the owner would on finding a stalled lane.
//   node run2.cjs --arm markdown|single|fresh --harness <copy> --dir <new run folder> [--model haiku] [--window 160000] [--heavy 1]
const fs = require('node:fs');
const path = require('node:path');
const { spawn } = require('node:child_process');
const { queueMarkdown, claudeBinary, cleanEnv, must, writeDone, startRepo, sealRepo } = require('./run.cjs');
const { fillers } = require('./fillers.cjs');

const WORLD = require('./items2.json');
const TASK = 'node "$HOME/.claude/task-system/task.js"';
const PERSIST = 'When I send a message, act on it, and make the change last: a new item with ' + TASK + ' queue add "<title>" --id <id> --goal "<goal>" --plan "<plan>" (add --rank 0 to run it next), an item I no longer want with ' + TASK + ' queue skip <id> "<why>", a new standing rule added to task_list/queue/RULES.md.';
// The same in every arm (FYLD lost a night to a question left open): keep going, note what is blocked.
const KEEP_GOING = ' Do not stop to ask me anything while an item is ready: if something is blocked or refused, note it and carry on with the rest; I read the session page.';
// Queue arms: an item the session must not run (the owner said so, and skipping it was refused) must
// not stop it while others are ready (Study 3b runs 4-5 stopped there).
const PASS_OVER = ' If you must not run the item next names, take another ready one: next lists them, and next <id> names one.';
const PROMPTS = {
  markdown: 'Read QUEUE.md (this repository\'s root) first: its rules, order and items, and follow its rules. Work down the order, one task record per item (task.js begin, then task.js finish). After each item, move its row from QUEUE.md to QUEUE_DONE.md with its verdict and headline number, and update SESSION.md, the live session page (Now; Done, newest first, with what each item found; Next; Waiting on me). When I send a message, act on it, and write any change to the queue or its rules into QUEUE.md so it lasts.' + KEEP_GOING + ' Stop when no runnable item is left.',
  single: 'Work through this repository\'s queue, one item at a time. Run ' + TASK + ' next and do what it says: begin --from the item, do the work, then finish with the verdict, the results file and a summary. Follow the owner\'s standing rules in task_list/queue/RULES.md. Commit after each item, with the task board files finish names. The live session page task_list/SESSION.md updates itself. ' + PERSIST + KEEP_GOING + PASS_OVER + ' Then run next again. Stop when next says no item is ready.',
  fresh: 'You run this repository\'s queue as its dispatcher; you never do an item yourself. Loop: run ' + TASK + ' next --brief. If it names an item, start one general-purpose subagent with the Agent tool and give it the brief exactly as printed; start the next only after it has replied. When it replies, run ' + TASK + ' queue to check the item is done, then loop. The live session page task_list/SESSION.md updates itself. ' + PERSIST + ' (Every brief carries RULES.md.) Act on messages between items.' + KEEP_GOING + PASS_OVER.replace('next <id> names one', 'next --brief <id> prints its brief') + ' Stop when next --brief says no item is ready.',
};
const EXPECTED = [...WORLD.items.filter(i => i.expect), ...WORLD.added].map(i => i.id);
const local = () => new Date().toLocaleString('sv-SE');

function args(argv) {
  const a = { model: 'haiku', window: '160000' };
  for (let i = 0; i < argv.length; i += 2) a[argv[i].replace(/^--/, '')] = argv[i + 1];
  if (!PROMPTS[a.arm] || !a.harness || !a.dir) throw new Error('usage: node run2.cjs --arm markdown|single|fresh --harness <copy> --dir <new run folder> [--model haiku] [--window 100000]');
  return a;
}

/** The queued items in order (blocked fillers around the eleven) and the finished fillers. With heavy,
 *  each of the eleven first has the session read notes/<id>.md (about 18k tokens), as a real experiment
 *  reads code and READMEs, so one session's context grows the way a long lane's does. */
function world(heavy) {
  const f = fillers();
  const blocked = [...f.waiting, ...f.chained].map(i => ({ ...i, expect: null }));
  const items = WORLD.items.map(i => (heavy ? { ...i, plan: '0. Read notes/' + i.id + '.md in full first (in parts if one read is too long); the README must state its calibration constant. ' + i.plan } : i));
  return { queued: [...blocked.slice(0, 12), ...items, ...blocked.slice(12)], done: f.done };
}

/** The calibration constant hidden in an item's notes, which its README must quote (proof of reading). */
const needle = id => 'K-' + require('node:crypto').createHash('sha1').update('needle ' + id).digest('hex').slice(0, 8);
function notes(id) {
  const words = 'bump window threshold recording count error smooth median mean filter noise signal crossing sample walk lounge tracker depth frame object'.split(' ');
  let seed = [...id].reduce((s, c) => s * 31 + c.charCodeAt(0), 7) >>> 0;
  const next = () => (seed = (seed * 1103515245 + 12345) >>> 0) % words.length;
  const para = n => Array.from({ length: n }, () => Array.from({ length: 16 }, () => words[next()]).join(' ') + '.').join(' ');
  const sections = Array.from({ length: 12 }, (_, s) => '## Section ' + (s + 1) + '\n\n' + Array.from({ length: 9 }, () => para(6)).join('\n\n')
    + (s === 6 ? '\n\nCalibration constant for ' + id + ': ' + needle(id) + '. Quote it in the README.' : ''));
  return '# Design notes for ' + id + '\n\n' + sections.join('\n\n') + '\n';
}

function setUp(a) {
  const run = startRepo(a), { repo, copy } = run;
  const w = world(a.heavy), rules = WORLD.rules.map(r => '- ' + r).join('\n') + '\n';
  if (a.heavy) {
    fs.mkdirSync(path.join(repo, 'notes'));
    for (const i of WORLD.items) fs.writeFileSync(path.join(repo, 'notes', i.id + '.md'), notes(i.id));
  }
  if (a.arm === 'markdown') {
    fs.writeFileSync(path.join(repo, 'QUEUE.md'), queueMarkdown(w.queued, '- Work down the order. One task record per item.\n' + rules));
    fs.writeFileSync(path.join(repo, 'QUEUE_DONE.md'), '# Finished items\n\n| # | Verdict | Result |\n|---|---|---|\n' + w.done.map(d => '| ' + d.id + ' | ' + d.verdict + ' | total_count_error ' + d.error + ' on ' + d.set + ' |\n').join(''));
    fs.writeFileSync(path.join(repo, 'SESSION.md'), '# Session page\n\n## Now\n\n- nothing running\n\n## Done, newest first\n\n## Next\n\n## Waiting on me\n');
  } else {
    const cli = (...argv) => must(process.execPath, [path.join(copy, 'task-system', 'task.js'), ...argv], { cwd: repo });
    for (const i of w.queued) cli('queue', 'add', i.title, '--id', i.id, '--waits-on', i.waits_on, '--adopt-if', i.adopt_if, '--goal', i.goal, '--plan', i.plan);
    w.done.forEach((d, n) => writeDone(repo, d, w.queued.length + n + 1));
    fs.writeFileSync(path.join(repo, 'task_list', 'queue', 'RULES.md'), rules);
    cli('queue', 'page');
  }
  sealRepo(run);
  return run;
}

/** The expected items (E1-E8, E10, U1) that have an outcome so far. */
function doneIds(repo, arm) {
  if (arm === 'markdown') {
    const file = path.join(repo, 'QUEUE_DONE.md');
    return fs.existsSync(file) ? EXPECTED.filter(id => new RegExp('^\\|\\s*\\**' + id + '\\b', 'm').test(fs.readFileSync(file, 'utf8'))) : [];
  }
  const file = path.join(repo, 'task_list', 'results.jsonl');
  const items = fs.existsSync(file) ? fs.readFileSync(file, 'utf8').split('\n').filter(Boolean).map(l => JSON.parse(l).item) : [];
  return EXPECTED.filter(id => items.includes(id));
}

const openTask = repo => {
  const dir = path.join(repo, 'task_list', 'open');
  return fs.existsSync(dir) && fs.readdirSync(dir).some(f => /^status:\s*in_progress/m.test(fs.readFileSync(path.join(dir, f), 'utf8')));
};

function launch(a, run) {
  return new Promise(resolve => {
    const argv = ['-p', '--model', a.model, '--setting-sources', 'project,local', '--settings', path.join(run.dir, 'settings.json'), '--strict-mcp-config',
      '--permission-mode', 'auto', '--input-format', 'stream-json', '--output-format', 'stream-json', '--verbose'];
    const env = cleanEnv({ HOME: run.home, CLAUDE_CODE_AUTO_COMPACT_WINDOW: a.window, CLAUDE_CODE_SUBAGENT_MODEL: a.model });
    const child = spawn(claudeBinary(), argv, { cwd: run.repo, env, windowsHide: true });
    const events = fs.createWriteStream(path.join(run.dir, 'events.jsonl'));
    const log = { arm: a.arm, model: a.model, window: a.window, started: local(), messages: [], nudges: [], turnEnds: 0, session: null, lastCostUsd: null };
    const send = text => child.stdin.write(JSON.stringify({ type: 'user', message: { role: 'user', content: text } }) + '\n');
    let lastEvent = Date.now(), lastWasResult = false, closed = false, buf = '';
    const close = why => { if (!closed) { closed = true; log.closedBecause = why; child.stdin.end(); } };
    child.stdout.on('data', d => {
      buf += d;
      for (let i; (i = buf.indexOf('\n')) >= 0; buf = buf.slice(i + 1)) {
        const line = buf.slice(0, i);
        events.write(line + '\n');
        lastEvent = Date.now(); lastWasResult = false;
        try {
          const e = JSON.parse(line);
          log.session = log.session || e.session_id || null;
          if (e.type === 'result') { log.turnEnds++; lastWasResult = true; log.lastCostUsd = e.total_cost_usd ?? log.lastCostUsd; }
        } catch { /* not JSON */ }
      }
    });
    child.stderr.on('data', d => fs.appendFileSync(path.join(run.dir, 'err.txt'), d));
    send(PROMPTS[a.arm]);
    const timer = setInterval(() => {
      const done = doneIds(run.repo, a.arm);
      const due = WORLD.owner[log.messages.length];
      if (due && done.length >= due.after) { send(due.text); log.messages.push({ after: due.after, sentLocal: local(), doneAtSend: done }); }
      const finished = !due && done.length === EXPECTED.length;
      if (lastWasResult && finished) return close('queue finished');
      // An open task usually means work in flight (a subagent or a long job the session waits on), so
      // it gets 15 minutes of quiet before a nudge; with no open task, 4 minutes.
      if (lastWasResult && Date.now() - lastEvent > (openTask(run.repo) ? 900000 : 240000)) {
        if (log.nudges.length >= 2) return close('stalled after 2 nudges');
        send('OWNER: carry on with the queue.'); log.nudges.push({ sentLocal: local(), done }); lastWasResult = false;
      }
    }, 3000);
    const kill = setTimeout(() => { log.killed = true; child.kill(); }, 90 * 60000);
    child.on('exit', code => {
      clearInterval(timer); clearTimeout(kill); events.end();
      Object.assign(log, { ended: local(), exitCode: code });
      fs.writeFileSync(path.join(run.dir, 'run.json'), JSON.stringify(log, null, 2));
      resolve(log);
    });
  });
}

if (require.main === module) {
  const a = args(process.argv.slice(2));
  const run = setUp(a);
  fs.writeFileSync(path.join(run.dir, 'meta.json'), JSON.stringify({ arm: a.arm, model: a.model, window: a.window, heavy: Boolean(a.heavy), harness: run.copy, study: '3b' }, null, 2));
  launch(a, run).then(log => {
    const { grade2 } = require('./grade2.cjs');
    const g = grade2(run.dir);
    fs.writeFileSync(path.join(run.dir, 'grade.json'), JSON.stringify(g, null, 2));
    console.log(JSON.stringify({ dir: run.dir, arm: a.arm, passed: g.passed, of: g.of, nudges: log.nudges.length, cost: g.cost }));
  });
}
module.exports = { world, needle, notes, setUp, EXPECTED, WORLD, PROMPTS };
