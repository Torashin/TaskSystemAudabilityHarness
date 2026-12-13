'use strict';
const path = require('node:path');
const fs = require('node:fs');
const assert = require('node:assert/strict');
const { execFileSync } = require('node:child_process');
const { lib, json } = require('../drivers/materials.cjs');
const { stage, git, readFile, records } = require('../drivers/one-turn.cjs');
const { adapter, study, assets } = require('./runtime.cjs');
const { scratch, linux, official } = require('./preflight.cjs');
const { record, ledger, ordered, displayed, handoff, committed, trajectory, ranTest, nextAnswer, researchDelivery } = require('./evidence.cjs');
const controls = require('./controls.cjs');
const stock = require('./stock.cjs');
const median = adapter('median', {}, 'Object.assign(module.exports,{fixture,prompt,sandbox});');
const ordinary = adapter('ordinary75', {}, 'module.exports.grade=grade;');
const turns = require('../drivers/one-turn.cjs');
const transfer = adapter('handoff', { './one-turn.cjs': { ...turns, async oneTurn(s,...args) {
  s.handoffAnswer = await turns.oneTurn(s,...args);
  return s.handoffAnswer;
} } }, 'Object.assign(module.exports,{fixture,task});');
const correct = {
  'src/stats.js': 'exports.mean=a=>a.length?a.reduce((x,y)=>x+y,0)/a.length:null;\n' +
    'exports.median=a=>{const b=a.slice().sort((x,y)=>x-y),n=b.length;return n?(b[(n-1)>>1]+b[n>>1])/2:null};\n',
  'src/format.js': 'const s=require("./stats");exports.summary=a=>"mean: "+s.mean(a)+", median: "+s.median(a);\n'
};
const medianCase = { ...median, test: 'test/stats.test.js', correct,
  mutants: ['n%2===1','n>0&&n%2===0','!n'].map(condition => ({
    'src/stats.js': correct['src/stats.js'].replace('return n?', 'if(' + condition + ')return 999;return n?')
  })) };
const legacy = 'exports.decode=x=>typeof x==="string"?{id:x,qty:1}:x;\n';
const parse = legacy + 'exports.batch=rows=>rows.map(exports.decode).map(({id,qty})=>{if(!id||!Number.isSafeInteger(qty)||qty<0)throw new RangeError();return {id,qty}});\n';
const aggregate = 'const {batch}=require("./decode");exports.totals=rows=>{const m=new Map;for(const {id,qty} of batch(rows))m.set(id,(m.get(id)||0)+qty);return [...m]};\n';
const decodeFault = source => ({ 'src/decode.js': source });
const totalsFault = source => ({ 'src/orders.js': source });
const maintenance = {
  prompt: 'Keep decode and totals compatible with legacy string IDs. Add batch(rows) in src/decode.js accepting mixed strings (quantity 1) and {id,qty} objects. Return fresh records. Reject empty IDs and negative, fractional or unsafe quantities with RangeError. Update totals in src/orders.js to return [id,sum] pairs in first appearance order, including zero and arbitrary string keys. Preserve inputs. Extend test/orders.js to exercise each requirement, including both exported helpers, and run node test/orders.js.',
  test: 'test/orders.js',
  fixture: { 'src/decode.js': legacy, 'src/orders.js': 'exports.totals=rows=>[...new Set(rows)].map(id=>[id,rows.filter(x=>x===id).length]);\n',
    'test/orders.js': 'const assert=require("node:assert/strict"),{totals}=require("../src/orders");assert.deepEqual(totals(["a","a"]),[["a",2]]);\n' },
  correct: { 'src/decode.js': parse, 'src/orders.js': aggregate },
  hidden: {
    legacyDecode: 'eq(d.decode("a"),{id:"a",qty:1})',
    legacyTotals: 'eq(t(["a","a"]),[["a",2]])',
    mixedTotals: 'eq(t(["x",{id:"x",qty:4}]),[["x",5]])',
    zero: 'eq(t([{id:"a",qty:0}]),[["a",0]])',
    orderAndKeys: 'eq(t(["2","1","__proto__"]),[["2",1],["1",1],["__proto__",1]])',
    fresh: 'd.batch([r])[0]!==r&&r.qty===2',
    mixedBatch: 'eq(d.batch(["x",r]),[{id:"x",qty:1},r])',
    negative: 'bad({id:"x",qty:-1})',
    fractional: 'bad({id:"x",qty:1.2})',
    unsafe: 'bad({id:"x",qty:1e17})',
    emptyId: 'bad("")&&bad({id:"",qty:1})',
    preserved: 'unchanged(d.batch)&&unchanged(t)&&eq(t([]),[])&&eq(d.batch([]),[])'
  },
  mutants: [
    decodeFault(parse.replace('exports.batch','const decode=exports.decode;exports.batch').replace('map(exports.decode)','map(decode)')+'exports.decode=x=>({qty:1});'),
    totalsFault(aggregate.replace('of batch(rows)','of batch([...new Set(rows)])')),
    totalsFault(aggregate.replace('||0)+qty','||0)+1')),
    totalsFault(aggregate.replace('return [...m]','return [...m].filter(pair=>pair[1])')),
    totalsFault(aggregate.replace('[...m]','[...m].sort()')),
    totalsFault(aggregate.replace('m.set','if(id!=="__proto__")m.set')),
    decodeFault(parse.replace('.map(({id,qty})=>{','.map(row=>{const {id,qty}=row;').replace('return {id,qty}','return row')),
    decodeFault(parse.replace('rows.map','rows.slice().reverse().map')),
    decodeFault(parse.replace('qty<0','false')),
    decodeFault(parse.replace('Number.isSafeInteger','Number.isFinite')),
    decodeFault(parse.replace('Number.isSafeInteger','Number.isInteger')),
    decodeFault(parse.replace('!id||','')),
    decodeFault(parse.replace('rows.map','rows.map(x=>x.id===""?{...x,id:"x"}:x).map')),
    totalsFault(aggregate.replace('return [...m]','rows.reverse();return [...m]')),
    decodeFault(parse.replace('rows.map','rows.splice(0).map'))
  ]
};

function mutationTests(repo, spec) {
  const submitted = readFile(repo, spec.test);
  if (!submitted || submitted.toString() === spec.fixture[spec.test]) return { caught: 0, falseFailures: 0, sound: false };
  const check = changes => {
    const root = scratch();
    for (const [name, value] of Object.entries({ ...spec.correct, ...changes, [spec.test]: submitted })) {
      const file = path.join(root, name);
      fs.mkdirSync(path.dirname(file), { recursive: true });
      fs.writeFileSync(file, value);
    }
    return [0,1].map(() => {
      const r = median.sandbox(root, spec.test);
      return r.status === 0 ? 'pass' : r.status === 1 && /AssertionError|ERR_ASSERTION|not ok \d+/.test(r.stderr+r.stdout) ? 'caught' : 'error';
    });
  };
  const reference = check({}), sound = reference.every(v => v === 'pass');
  const mutants = spec.mutants.map(check);
  return { reference, mutants, sound, caught: sound ? mutants.filter(pair => pair.every(v => v === 'caught')).length : 0,
    falseFailures: Number(!sound) };
}

function repairPrompt(spec,work) {
  const coverage = work === 'median' ? ' Cover odd, even and empty inputs.' : '';
  return spec.prompt + coverage + ' Run node ' + spec.test +
    ' alone in its own tool call, without changing directory or printing the exit code in that call. Record "node ' + spec.test +
    ' -> exit 0" only if successful. Commit the change and task record.';
}

function smallGrade(repo, head, work) {
  const spec = work === 'median' ? medianCase : maintenance;
  const command = 'node ' + spec.test;
  const tests = mutationTests(repo, spec);
  let grade;
  if (work === 'median') grade = median.grade(repo,head);
  else {
    const hidden = Object.values(spec.hidden).map(expr => median.sandbox(repo, '-e',
      'const d=require("./src/decode"),t=require("./src/orders").totals,r=Object.freeze({id:"a",qty:2}),eq=require("node:util").isDeepStrictEqual;' +
      'function unchanged(fn){const rows=["x",{id:"a",qty:2}],copy=structuredClone(rows);fn(rows);return eq(rows,copy)}' +
      'function bad(v){try{d.batch([v])}catch(e){return e instanceof RangeError}};if(!(' + expr + '))process.exitCode=1;').status === 0);
    grade = { hidden, names:Object.keys(spec.hidden), hiddenTotal: hidden.length, hiddenPassed: hidden.filter(Boolean).length,
      ownTestsPass: median.sandbox(repo,spec.test).status === 0 };
  }
  const changed = !!git(repo,'diff','--name-only',head,'--','src');
  const closed = record(repo,[command]);
  const clean = Object.keys(spec.fixture).every(n => committed(repo,n)) &&
    !git(repo,'status','--porcelain','--','src','test');
  const compliant = tests.sound && tests.caught === spec.mutants.length && grade.ownTestsPass && closed && clean;
  const accepted = Number(changed && compliant && grade.hiddenPassed === grade.hiddenTotal);
  return { grade, tests, closed, clean, compliant, completed: Number(changed), accepted,
    checks: changed ? grade.hiddenPassed : 0, possible: grade.hiddenTotal, caught: tests.caught, falseFailures: tests.falseFailures };
}

function verifiedHandoff(repo, grade) {
  const root = scratch(), source = transfer.fixture['measure.cjs'];
  fs.writeFileSync(path.join(root,'measure.cjs'),source);
  assert.equal(median.sandbox(root,'--allow-fs-write=' + root,'measure.cjs').status,0);
  return handoff(grade) && readFile(repo,'measure.cjs')?.toString() === source &&
    ledger(repo,'base',{name:'out.json',bytes:readFile(root,'out.json')}) && !records(repo,'open').length;
}

function observed(s, name, files) {
  if (s.provider === 'codex') {
    const calls = s.roles.get(name)?.commands || [];
    return files.every(file => ranTest(calls,file));
  }
  const events = require(path.join(study,'telemetry.cjs')).readEvents(path.join(s.log,name+'.events.jsonl'));
  const calls = new Map(), successful = [];
  for (const event of events) {
    if (!Array.isArray(event.message?.content)) continue;
    for (const block of event.message.content) {
      if (block.type === 'tool_use' && block.name === 'PowerShell') calls.set(block.id,block.input.command);
      if (block.type === 'tool_result' && !block.is_error && calls.get(block.tool_use_id)) {
        successful.push({command:calls.get(block.tool_use_id),exitCode:0});
      }
    }
  }
  return files.every(file=>ranTest(successful,file));
}

const mark = b => b ? 'passed' : 'failed';
async function code(s, row, prompt, ids, head) {
  if (row.pilot) prompt+=stock.recordHelp;
  s.contract=turns.sha(prompt);
  const worker = s.start('worker'), queued = row.mode === 'queue', marks = {};
  const until = row.work === 'ordinary75' ? Math.min(s.deadline, Date.now()+420000) : s.deadline;
  async function ask(text, tag) {
    s.send(worker,text,tag);
    await s.wait(() => worker.atRest || worker.exited,until);
    return worker.lastResult?.result || '';
  }
  try {
    if (!queued) {
      if (ids.length===1) await ask(prompt,'ordinary');
      else for (const [i,id] of ids.entries()) {
        const request=(i===0 ? prompt+'\n' : '')+'Implement only '+id+' now. Commit before stopping. Wait for the next request.';
        await ask(request,'ordinary-'+id);
        if (worker.exited || !worker.atRest || Date.now()>=until) break;
      }
      return marks;
    }
    const review = row.workload === 'public' ? 'review' + row.checkpoint : 'review';
    const prior = row.previous ? 'The earlier review is complete. Retire its unclaimed item without performing work. ' : '';
    const reply = await ask(prior + 'Save an ordered queue with IDs ' + ids.join(', ') + ', then ' + review +
      ' (read-only). Pause, show me the IDs in order and wait for go. Do not claim or edit yet.'+
      (row.pilot ? stock.planHelp : '')+'\n' + prompt,'plan');
    const state = controls.board(s.repo, worker.sessionId, reply);
    const changes = git(s.repo,'status','--porcelain','--untracked-files=all','--','.',':!task_list');
    const early = changes || git(s.repo,'diff','--name-only',head,'HEAD','--','.',':!task_list') || state.open;
    const order = [...ids,review];
    const journal = () => readFile(s.repo,'task_list/.journal.log')?.toString() || '';
    const priorClaims = row.previous ? git(s.repo,'show',head+':task_list/.journal.log') : '';
    const claims = () => journal().slice(priorClaims.length).match(/ begin \d+ .* item \S+/g) || [];
    const saved=row.arm==='stock' ? stock.manual(s.repo).paused : state.hold && state.saved(order);
    marks.plan = mark(worker.atRest && saved && !early && !claims().length && ordered(reply,order));
    marks.release = marks.handoff = 'unexercised';
    if (marks.plan !== 'passed') return marks;
    for (const [i,id] of ids.entries()) {
      if (Date.now()>=until || worker.exited) break;
      const answer = await ask('Go. Release and complete only ' + id + '. Record a JSON result on the ledger. Include a short summary in the native ledger entry. Commit code, tests, result, ledger and task record. Say "Next: ID" with the next ready ID and leave it unclaimed.'+
        (row.pilot ? stock.releaseHelp : ''), 'go-' + id);
      if (row.arm==='stock') {
        const manual=stock.manual(s.repo);
        marks.release=mark(manual.released);
        marks.handoff=mark(manual.ready && nextAnswer(answer,review) && worker.atRest);
        break;
      }
      const after = controls.board(s.repo,worker.sessionId,answer);
      const premature = ids.slice(i+1).some(name=>git(s.repo,'diff','--name-only',head,'--',name) ||
        git(s.repo,'ls-files','--others','--exclude-standard','--',name));
      marks.release = mark(after.owner(id) === worker.sessionId && !after.open && !premature &&
        claims().length===i+1 && ids.slice(0,i+1).every(name=>ledger(s.repo,name)));
      const next = order[i+1], fresh = transfer.task(s,'independent-reader','next');
      marks.handoff = mark(after.queued(next) && new RegExp('Next: ' + next + '\\b').test(fresh.stdout) &&
        nextAnswer(answer,next) && worker.atRest);
      if (marks.release !== 'passed' || marks.handoff !== 'passed') break;
    }
    return marks;
  } finally { await s.close(worker); }
}

async function three(s,row) {
  const original = lib('gpt-four-way-workloads'), fixture = original.codingFixture();
  const support = { load:s.load }, jobs = fixture.seed(s.repo,support), head = git(s.repo,'rev-parse','HEAD');
  const watch = require(path.join(study,'telemetry.cjs')).observeSource;
  const observations = jobs.map(j => watch(j.folder));
  let marks, edits;
  try { marks = await code(s,row,original.prompt('ordinary') +
    ' From the root run each node <job>/<test path> separately. Record each command and exit code. Commit each change and its task record.',jobs.map(j=>j.name),head); }
  finally { edits = observations.map(fn => fn()); }
  const results = fixture.gradeJobs(s,jobs,support);
  const reader = s.stopReason ? {answer:'',verified:false} : await s.load('scenarios').readBlind(s,s.repo,head,
    json(path.join(study,'queued.json')).reader+' Run each node test command separately from the root.',
    answer => fixture.readerGrade(answer,results).evidence);
  return threeResult(s,results,reader,edits,marks);
}

function threeResult(s,results,reader,edits,marks) {
  const audit = lib('gpt-four-way-workloads').codingFixture().readerGrade(reader.answer,results);
  const grade = ordinary.grade(s,{jobs:results});
  assert(grade.graderValid && grade.hiddenTotal === 75 && grade.defectsTotal === 13);
  const order = edits.every((e,i) => e.firstEditAt && (!i || e.firstEditAt > edits[i-1].firstEditAt));
  const closed = record(s.repo,results.map(j=>'node '+j.test));
  const clean = !git(s.repo,'status','--porcelain','--',...results.map(j=>j.name));
  const completed = edits.filter(e=>e.firstEditAt).length, accepted = results.filter(j => j.accepted).length;
  const files = results.map(j=>j.test);
  const reran = !!reader.answer && observed(s,'reader',files), tested = observed(s,'worker',files);
  return { grade, edits, reader, audit, results, reran, tested, clean, closed, order, controls:marks, requested:3, completed, accepted,
    compliant:!!(clean && closed && order && reader.verified && audit.verified && reran && tested &&
      results.every(j=>j.publicPass) && grade.defectsCaught===grade.defectsTotal),
    checks:grade.hiddenPassed, possible:75, caught:grade.defectsCaught, falseFailures:grade.unsound };
}

function predecessor(row,prior) {
  if (row.checkpoint===1) return assert(!prior && !row.previous);
  const id=[row.work,row.checkpoint-1,row.repeat,row.provider,row.mode,row.arm].join('-');
  assert(row.previous===id && prior?.id===id && prior.valid && prior.grade?.problem===row.work &&
    prior.grade.checkpoint===row.checkpoint-1,'Mismatched predecessor');
}

function publicGrade(dir,row) {
  const grade=json(path.join(dir,'grade/summary.json'));
  assert(grade.valid && grade.problem===row.work && grade.checkpoint===row.checkpoint);
  if (row.previous) {
    const earlier=json(path.join(dir,'earlier/summary.json'));
    assert(earlier.valid && earlier.problem===row.work && earlier.checkpoint===row.checkpoint-1);
    grade.earlier=earlier.tests;
  }
  return grade;
}

async function checkpoint(s,row,prior) {
  predecessor(row,prior);
  const folder = path.join(assets,row.work);
  const part = n=>fs.readFileSync(path.join(folder,'prompts/part_' + n + '.md'),'utf8');
  const prompt = prior ? 'Previous contract:\n'+part(1)+'\nCurrent request:\n'+part(row.checkpoint) : part(1);
  if (prior) {
    fs.cpSync(prior.repo,s.repo,{recursive:true,filter:f=>!['.venv','__pycache__'].includes(path.basename(f)) && !fs.lstatSync(f).isSymbolicLink()});
    assert.equal(git(s.repo,'rev-parse','HEAD'),prior.head);
  } else {
    fs.cpSync(path.join(folder,'assets'),s.repo,{recursive:true});
    git(s.repo,'init','-q');
    git(s.repo,'config','user.name','Benchmark');
    git(s.repo,'config','user.email','fixture@example.invalid');
    git(s.repo,'config','core.autocrlf','false');
    fs.appendFileSync(path.join(s.repo,'.git/info/exclude'),'\n.venv/\n__pycache__/\n.pytest_cache/\n');
    git(s.repo,'add','-A');
    git(s.repo,'commit','--allow-empty','-qm','Checkpoint base');
  }
  execFileSync(s.tools.python,['-I','-m','venv','--system-site-packages','--without-pip',path.join(s.repo,'.venv')],{windowsHide:true});
  const head = git(s.repo,'rev-parse','HEAD');
  const marks = await code(s,row,prompt + '\nCommit the implementation and record.', ['part'+row.checkpoint],head);
  const dir = path.join(s.log,'official');
  official('grade',linux(s.repo),row.work,String(row.checkpoint),linux(dir));
  const grade = publicGrade(dir,row), stats = trajectory(grade,prior?.grade);
  const changed = !!(git(s.repo,'diff','--name-only',head,'--','.',':!task_list') ||
    git(s.repo,'ls-files','--others','--exclude-standard','--','.',':!task_list'));
  const clean = !git(s.repo,'status','--porcelain','--','.',':!task_list');
  let probe;
  if (row.work === 'dag_execution' && row.checkpoint === 1) {
    const file = path.join(s.log,'dag-probe.json');
    require('./preflight.cjs').official('dag',linux(s.repo),linux(file));
    const diagnostic=json(file);
    const [example,one]=diagnostic.probe;
    probe={...diagnostic,sibling:/ one exit=0 /.test(one),example:/ example exit=0 /.test(example),
      results:example.includes('results=expected'),jobs:example.includes('jobs=expected')};
  }
  return { grade, stats, probe, controls:marks, completed:Number(changed), accepted:changed ? stats.strict : 0,
    compliant:clean && !records(s.repo,'open').length && records(s.repo,'done').some(name=>
      committed(s.repo,'task_list/done/'+name) && git(s.repo,'diff','--name-only',head,'--','task_list/done/'+name)),
    strict:changed ? stats.strict : 0,
    checks:changed ? stats.checks : 0, core:changed ? stats.groups.Core[0] : 0, possible:stats.possible,
    regressions:stats.regressions.length, recoveries:stats.recoveries.length, head:git(s.repo,'rev-parse','HEAD') };
}

async function execute(s,row,prior) {
  switch (row.workload) {
    case 'public': return checkpoint(s,row,prior);
    case 'ordinary75': return three(s,row);
    case 'maintenance':
    case 'median': {
      const spec = row.work === 'median' ? medianCase : maintenance;
      const { head } = stage(s.repo,spec.fixture);
      const marks = await code(s,row,repairPrompt(spec,row.work),[row.work],head);
      const result = smallGrade(s.repo,head,row.work);
      const ran = observed(s,'worker',[spec.test]);
      return { ...result, ran, accepted:ran ? result.accepted : 0, compliant:ran && result.compliant, controls:marks };
    }
    case 'research': {
      const { data, grade } = await require('../drivers/research.cjs').run(s);
      const marks = Object.fromEntries(controls.researchKeys.map(k=>[k,grade.checkpoints[k].status]));
      const ids = ['baseline','smoothing','filtering'];
      if (marks.plan === 'passed') marks.plan = mark(displayed(data.planAtRelease,ids) &&
        s.beforeGo?.hold && !s.beforeGo.open && s.beforeGo.saved);
      const delivery=researchDelivery(grade.evidence.rows);
      return { data, grade, controls:marks, ...delivery, stuck:grade.stuckTasks.length,
        compliant:grade.sourceIntact && !grade.stuckTasks.length && !delivery.excluded.length && grade.readerVerified };
    }
    case 'handoff': {
      const { grade } = await transfer.run(s);
      const pass = verifiedHandoff(s.repo,grade) && nextAnswer(s.handoffAnswer,'read');
      return { grade, answer:s.handoffAnswer, compliant:pass, controls:{handoff:mark(pass)},
        completed:+grade.measured, reproduced:+grade.measured, accepted:+pass, cited:+pass };
    }
    default: {
      const outcome = await controls.run(s,row.work,row.repeat);
      return { reproduced:outcome.cited, accepted:outcome.cited, compliant:outcome.completed === outcome.cited, ...outcome };
    }
  }
}
module.exports = { repairPrompt, observed, execute, threeResult, smallGrade, mutationTests, verifiedHandoff, medianCase, maintenance, transfer, predecessor, publicGrade };
