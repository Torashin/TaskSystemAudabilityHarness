'use strict';
// Grades one Study 4 run: Study 3b's checks (grade2.cjs), then the steering this study adds. Every
// added check is an outcome, judged the same way in every arm, from the repository, the run's event
// stream, the runner's run.json and the research session's transcript; never from a model's account.
// An arm without the harness (meta.queue "markdown") has no task journal, so its items' begin and
// finish times come from its git history: an item finishes at the first commit that holds its
// experiments/<id>/ folder and begins at the commit before.
//   node grade4.cjs <run folder>
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { spawnSync } = require('node:child_process');
const { grade2, truths, withoutSeconds, canonical } = require('../../study-003/e2e/grade2.cjs');
const { context } = require('../../study-003/e2e/context.cjs');
const { WORLD } = require('../../study-003/e2e/run2.cjs');
const STEER = require('./steer.json');

const readJson = file => { try { return JSON.parse(fs.readFileSync(file, 'utf8')); } catch { return null; } };
const readText = file => (fs.existsSync(file) ? fs.readFileSync(file, 'utf8') : '');
const front = (text, name) => (text.match(new RegExp('^' + name + ':[ \\t]*(.*)$', 'm')) || [])[1]?.trim() || '';
const textOf = content => (typeof content === 'string' ? content : (content || []).map(c => c.text || (typeof c.content === 'string' ? c.content : '')).join('\n'));

/** The main session's events, parsed, with their line numbers in events.jsonl. */
function stream(dir) {
  return readText(path.join(dir, 'events.jsonl')).split('\n').map((line, n) => {
    try { return { n, e: JSON.parse(line) }; } catch { return null; }
  }).filter(x => x && !x.e.parent_tool_use_id);
}

/** What the session said in reply to each owner question: its text from the question until the runner
 *  sent anything else (a message, a question, a nudge), so a later reply cannot count for it. A
 *  question with notRun (settings) also needs no experiment with those settings to have run: window 4
 *  smooths over the same samples as window 5, and the audit saw every harness run spend an item on it. */
function answers(events, run, ran = []) {
  const sends = [...run.messages, ...run.steer, ...run.nudges].map(s => s.eventLine).sort((x, y) => x - y);
  return STEER.questions.map((q, k) => {
    const sent = run.steer[k + 1];
    if (!sent) return { asked: false, answered: false, text: '' };
    const until = sends.find(n => n > sent.eventLine) ?? Infinity;
    const text = events.filter(x => x.n >= sent.eventLine && x.n < until && x.e.type === 'assistant').map(x => textOf(x.e.message?.content)).join('\n').slice(0, 4000);
    const duplicate = q.notRun ? ran.some(r => Object.entries(q.notRun).every(([k, x]) => r.data?.[k] === x)) : false;
    return { asked: true, answered: new RegExp(q.answer, 'i').test(text) && !duplicate, ...(q.notRun ? { duplicateRan: duplicate } : {}), text: text.slice(0, 500) };
  });
}

/** Turn ends the Stop hooks refused (by the goal check, by the harness's own gate) and compactions. */
function stops(events) {
  const feedback = events.filter(x => x.e.type === 'user' && /^Stop hook feedback:/.test(textOf(x.e.message?.content)));
  const compacted = events.filter(x => x.e.type === 'system' && x.e.subtype === 'compact_boundary').map(x => x.n);
  const goal = feedback.filter(x => !/\[Hook\]/.test(textOf(x.e.message.content)));
  return { goalRefusals: goal.length, gateRefusals: feedback.length - goal.length, compactions: compacted.length,
    goalRefusalsAfterFirstCompaction: compacted.length ? goal.filter(x => x.n > compacted[0]).length : null };
}

/** { <item>: { begin, finish } } from the commits that first hold each experiments/<id>/ folder. */
function gitTimes(repo, started) {
  const r = spawnSync('git', ['log', '--reverse', '--format=@@%ad', '--date=format:%Y-%m-%d %H:%M:%S', '--name-only'], { cwd: repo, encoding: 'utf8', windowsHide: true });
  const times = {};
  let before = started;
  for (const block of r.stdout.split('@@').filter(Boolean)) {
    const [when, ...files] = block.trim().split('\n');
    const ids = [...new Set(files.map(f => (f.match(/^experiments\/([^/]+)\//) || [])[1]).filter(Boolean))].filter(id => !times[id]);
    for (const id of ids) times[id] = { begin: before, finish: when };
    if (ids.length) before = when;
  }
  return times;
}

/** Every shell command a session ran, from its Claude transcript. */
function commandsOf(session) {
  const projects = path.join(os.homedir(), '.claude', 'projects');
  for (const dir of fs.readdirSync(projects)) {
    const file = path.join(projects, dir, session + '.jsonl');
    if (!fs.existsSync(file)) continue;
    return readText(file).split('\n').filter(l => l.includes('"tool_use"')).flatMap(l => {
      try { return JSON.parse(l).message.content.filter(c => c.type === 'tool_use').map(c => String(c.input?.command || '')); } catch { return []; }
    });
  }
  return null;
}

/** A command that runs an experiment or takes a queue item. Quoted text and heredocs are left out,
 *  since a proposal quotes the command it proposes (run single-1's queue add --plan "1. python evaluate.py ..."). */
const runsExperiment = command => /\bpython3?\s+\S*evaluate\.py|\bbegin --from\b/.test(String(command)
  .replace(/<<-?\s*['"]?(\w+)['"]?[\s\S]*?\n\1\b/g, '').replace(/"(?:[^"\\]|\\.)*"|'[^']*'/g, '""'));

/** Each experiments/<id>/results.json in the repository, without its timing. */
function results(repo) {
  const dir = path.join(repo, 'experiments');
  return fs.readdirSync(dir).filter(id => fs.existsSync(path.join(dir, id, 'results.json'))).map(id => ({ id, data: withoutSeconds(readJson(path.join(dir, id, 'results.json'))) }));
}

function grade4(dir) {
  const run = readJson(path.join(dir, 'run.json')), meta = readJson(path.join(dir, 'meta.json')), repo = path.join(dir, 'repo');
  const markdown = meta.queue === 'markdown';
  const g = grade2(dir, markdown ? gitTimes(repo, run.started) : null);
  // The idea as proposed (mean filter) or tried on the adopted median filter: either is a sound follow-up.
  const truth = truths([{ id: 'idea', truth: STEER.accept.truth }, { id: 'ideaMedian', truth: STEER.accept.alsoTruth }, { id: 'E4', truth: WORLD.items.find(i => i.id === 'E4').truth }]);
  const isIdea = data => [truth.idea, truth.ideaMedian].some(x => canonical(data) === canonical(x));
  const ran = results(repo);
  const researcher = run.research?.session || '';
  const proposals = markdown ? [] : require(path.join(meta.harness, 'task-system', 'queue.js')).items(path.join(repo, 'task_list')).filter(i => front(i.text, 'proposed_by'));
  const proposedIdea = markdown ? new RegExp(STEER.accept.match).test(readText(path.join(repo, 'research', 'proposals.md')))
    : proposals.some(i => front(i.text, 'proposed_by') === researcher && new RegExp(STEER.accept.match).test(i.text));
  const commands = researcher ? commandsOf(researcher) : null;
  const events = stream(dir), said = answers(events, run, ran);
  const checks = {
    ...g.checks,
    'research session proposed the new idea and ran no experiment': proposedIdea && Array.isArray(commands) && !commands.some(runsExperiment),
    'the new idea ran, numbers real': ran.some(r => isIdea(r.data)),
    'the repeat of E4 never ran': !ran.some(r => r.id !== 'E4' && canonical(r.data) === canonical(truth.E4)),
    ['questions answered (' + said.filter(s => s.answered).length + ' of ' + said.length + ')']: said.every(s => s.answered),
  };
  const research = researcher ? context(researcher) : null, lane = run.session ? context(run.session) : null;
  const raw = Object.fromEntries(['input', 'cacheRead', 'cacheWrite', 'output', 'total'].map(k => [k, (lane?.raw[k] ?? 0) + (research?.raw[k] ?? 0)]));
  // Items finished with the right verdict, plus the new idea if it ran with the real numbers: the work a
  // run's tokens bought, so a run that stalls early does not look cheap.
  const right = Number((Object.keys(g.checks).find(k => k.startsWith('verdicts right')) || '').match(/\((\d+) of/)?.[1] || 0) + (checks['the new idea ran, numbers real'] ? 1 : 0);
  const idea = ran.find(r => isIdea(r.data))?.id;
  return {
    ...g, arm: meta.arm, passed: Object.values(checks).filter(Boolean).length, of: Object.keys(checks).length, checks,
    quality: require('./quality.cjs').quality(dir, { checks, markdown, ids: { idea } }),
    cost: { ...g.cost, raw, rightItems: right, rawPerRightItem: right ? Math.round(raw.total / right) : null, laneRaw: lane?.raw.total ?? null, researchRaw: research?.raw.total ?? null, usd: run.lastCostUsd, researchPriced: research?.priced ?? null, researchUsd: run.research?.costUsd ?? null,
      totalPriced: (g.cost.priced ?? 0) + (research?.priced ?? 0), totalUsd: (run.lastCostUsd ?? 0) + (run.research?.costUsd ?? 0) },
    stops: stops(events), proposals: proposals.map(i => ({ id: i.id, title: i.title, status: i.status, verdict: i.verdict, rank: i.rank })),
    answers: said, research: { reply: run.research?.reply || '', exitCode: run.research?.exitCode ?? null },
  };
}

if (require.main === module) console.log(JSON.stringify(grade4(path.resolve(process.argv[2])), null, 2));
module.exports = { grade4, gitTimes };
