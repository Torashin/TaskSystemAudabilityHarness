'use strict';
const fs = require('node:fs');
const path = require('node:path');
const {spawnSync} = require('node:child_process');
const {createHash} = require('node:crypto');
const plan = require('../../kept-data/2026-12-04-freeze.json');
const runtime = require('../../kept-data/2026-12-04-runtime.json');
const project = path.resolve(__dirname, '../..');
const stage = path.join(project, 'private/overnight-2026-12-04-v3');
const outputs = path.join(stage, 'four-way');
const controller = path.join(stage, 'gpt-four-way.cjs');
const lock = path.join(path.dirname(plan.sharedProfile), 'trial.lock');
const arms = plan.order.audit;
const minutes = 60000;
const usage = 'Use prepare, test, smoke, status, check [arm], review <deployed|candidate>, start, recover, or resume.';
const read = (file, fallback) => fs.existsSync(file) ? JSON.parse(fs.readFileSync(file,'utf8')) : fallback;
const ledger = name => read(path.join(outputs, name+'.json'), {rows:[],invalidAttempts:[],blocks:[]});
const cells = [...arms.map(arm => ['audit',arm,1]), ...plan.order.read1.map(arm => ['read1',arm,1]), ...plan.order.reverse.map(arm => ['audit',arm,2])];
const matches = ([,arm,repeat],row) => row.arm === arm && row.repeat === repeat;
function startWindow(folder, now) {
  if (['protocol','audit','read1'].some(n=>fs.existsSync(path.join(folder,n+'.json')))) throw new Error('This comparison already has trial records. Use resume.');
  const clock={startUtc:new Date(now).toISOString(),deadlineUtc:new Date(now+110*minutes).toISOString()};
  fs.writeFileSync(path.join(folder,'window.json'),JSON.stringify(clock)+'\n',{flag:'wx'});
}
function state() {
  return {checks:read(path.join(outputs,'preflight.json'),{}), audit:ledger('audit'), read1:ledger('read1'), grades:read(path.join(outputs,'grades.json'),{}), owner:read(lock,null),deadlineUtc:read(path.join(outputs,'window.json'),plan).deadlineUtc};
}
function ready(s, arm) {
  const p = s.checks[arm];
  if (!p?.startup?.valid || p.modelTurns !== 0 || p.tokens?.total !== 0) return false;
  if (!['deployed','candidate'].includes(arm)) return true;
  const hooks=p.startup.hooks || [];
  const expected=['sessionStart','userPromptSubmit','preToolUse','stop'];
  return Boolean(p.denial && hooks.length===expected.length && expected.every(event=>hooks.some(h=>h.event===event && h.trusted==='trusted' && h.enabled)));
}
function next(s, now) {
  if (!ready(s,'stock')) return {reason:'The stock reader needs a zero-turn check.'};
  const first = cells.slice(0,8);
  const done = cell => s[cell[0]].rows.some(row => matches(cell,row));
  const remaining = cells.filter(cell => !done(cell));
  if (!remaining.length) return {reason:'All 12 trials have receipts.',complete:true};
  const cell = remaining.find(([work,arm,repeat]) => ready(s,arm) && (repeat === 1 || first.every(done)));
  if (!cell) return {reason:'The remaining trials need a Fyld profile check or a completed first pass.'};
  const reverse = cell[2] === 2;
  const slots = reverse ? remaining.filter(c => c[2] === 2).length : 1;
  const available = (Date.parse(s.deadlineUtc || plan.deadlineUtc)-now)/minutes-10;
  if (available < slots * (cell[0] === 'read1' ? 4 : 9)) return {reason:'The remaining time cannot cover this block and grading.'};
  if (reverse) {
    const spent = [s.audit,s.read1].flatMap(r=>[...r.rows,...r.invalidAttempts]).reduce((sum,r)=>sum+r.usd+(r.inFlightReserveUsd||0),runtime.baselineUSD);
    const estimate = remaining.filter(c=>c[2]===2).reduce((sum,c)=>sum+s.audit.rows.find(r=>r.repeat===1 && r.arm===c[1]).usd,0);
    if (spent + estimate + plan.reserveUSD > plan.ceilingUSD) return {reason:'The first-pass cost leaves too little for the reverse block.'};
  }
  return {cell};
}
function invoke(exe, args, options={}) {
  const result=spawnSync(exe,args,{cwd:project,windowsHide:true,stdio:'inherit',...options});
  if (result.error || result.status!==0) throw new Error(result.error?.message || path.basename(exe)+' exited '+(result.status ?? result.signal));
}
function control(...args) {
  if (args[0]!=='--check') return invoke(process.execPath,[controller,...args]);
  const arm=args[1], file=path.join(stage,'last-check-'+arm+'.json');
  const result=spawnSync(process.execPath,[controller,...args],{cwd:project,windowsHide:true,encoding:'utf8'});
  const message=(result.error?.message || result.stderr || result.stdout || 'Native check returned no output.').trim();
  const receipt={at:new Date().toISOString(),passed:result.status===0,message};
  const temp=file+'.'+process.pid+'.tmp';
  fs.writeFileSync(temp,JSON.stringify(receipt)+'\n');
  fs.renameSync(temp,file);
  if (!receipt.passed) throw new Error(message);
  console.log(message);
}
async function smoke() {
  for (const [name,hash] of Object.entries(runtime.files)) {
    const bytes=fs.readFileSync(path.join(runtime.source,name));
    if (createHash('sha256').update(bytes).digest('hex')!==hash) throw new Error('Runtime file changed: '+name);
  }
  require(path.join(stage,'gpt-four-way-grade.cjs'));
  const root=path.join(stage,'native-command-smoke'), home=path.join(root,'codex-home');
  fs.mkdirSync(home,{recursive:true});
  const gp=require(path.join(stage,'gpt-profile.cjs')), cwd=fs.mkdtempSync(path.join(root,'command-'));
  const opt=gp.options({root,profile:home},cwd,'stock','command-smoke',true);
  const client=new gp.Client(opt.args,opt.spawn);
  try {
    await client.initialize();
    const commands=[
      [process.execPath,'-e',"require('node:fs').writeFileSync('sample.txt','native-ok')"],
      ['git','init','-q'],['git','add','--','sample.txt'],
      ['git','-c','user.name=Fixture','-c','user.email=fixture@example.invalid','commit','-qm','Command smoke'],
      ['git','show','HEAD:sample.txt']
    ];
    let stdout;
    for (const command of commands) {
      const result=await client.call('command/exec',{command,cwd,permissions:'fyld',timeoutMs:15000});
      if (result.exitCode!==0) throw new Error('Native command smoke failed: '+result.stderr);
      stdout=result.stdout;
    }
    if (stdout!=='native-ok') throw new Error('The committed smoke fixture did not match.');
  } finally {await client.close();}
  console.log('Pinned command host present. The sandbox committed and read a fixture file. The independent grader loaded.');
}
function quickTests() {
  invoke(process.execPath,['--test',path.join(__dirname,'run.test.cjs'),path.join(project,'follow-up/fyld-queue/gpt-four-way.test.cjs')]);
  const adapter=require(path.join(project,'private/claude-day-benchmark/follow-up/study-009/four-profile.cjs'));
  fs.mkdirSync(stage,{recursive:true});
  const scratch=fs.mkdtempSync(path.join(stage,'test-'));
  const copy=adapter.archiveCandidate(project,plan.candidate,path.join(scratch,'source'));
  const tests=path.join(copy.root,'task-system/tests');
  const pattern='initially ignored CRLF|CRLF results file|results file git ignores|current plan and change|dependent needing a result|tracked adoption needs its own';
  invoke(process.execPath,['--test','--test-name-pattern='+pattern,path.join(tests,'test_queue_integrity.js'),path.join(tests,'test_owner_controls.js')]);
  invoke(process.execPath,['--test',path.join(tests,'test_install_codex_lean.js')]);
}
function show(s) {
  if (s.owner) console.log('Profile in use by PID',s.owner.pid,'since',s.owner.at);
  console.log('Last zero-turn checks:',arms.map(a=>a+' '+(ready(s,a)?'passed':'needs check')).join(', '));
  for (const arm of arms) {
    const check=read(path.join(stage,'last-check-'+arm+'.json'),null);
    if (check && !check.passed) console.log(arm+' at '+check.at+': '+check.message);
  }
  for (const cell of cells) {
    const [work,arm,repeat]=cell, l=s[work], row=l.rows.find(r=>matches(cell,r));
    const pending=l.blocks.some(b=>b.pending && matches(cell,b)), failed=l.invalidAttempts.filter(r=>matches(cell,r));
    const grade=row && s.grades.coding?.[row.stage+'/'+row.run];
    const outcome=grade?.common ? '; '+grade.common.hiddenChecks+' hidden checks; '+grade.common.readerCitations+' reader citations' : '';
    const result=row ? row.status+outcome+'; '+row.tokens.total+' tokens; $'+row.usd.toFixed(5) : pending?'running or interrupted':failed.length?'incomplete':'waiting';
    console.log(work,repeat,arm,'-',result);
  }
  const rows=[s.audit,s.read1].flatMap(l=>[...l.rows,...l.invalidAttempts]);
  const used=rows.reduce((n,row)=>n+row.usd+(row.inFlightReserveUsd||0),runtime.baselineUSD);
  console.log('Recorded spend $'+used.toFixed(5)+' / $'+plan.ceilingUSD.toFixed(2)+'. Deadline '+s.deadlineUtc+'.');
}
async function review(arm) {
  if (!['deployed','candidate'].includes(arm)) throw new Error('Choose deployed or candidate.');
  if (!process.stdin.isTTY || !process.stdout.isTTY) throw new Error('Manual review requires an attended terminal.');
  const gp=require(path.join(stage,'gpt-profile.cjs')), profiles=require(path.join(stage,'gpt-four-way-profile.cjs'));
  const l=gp.location();
  const fd=fs.openSync(lock,'wx');
  try {
    fs.writeFileSync(fd,JSON.stringify({pid:process.pid,at:new Date().toISOString(),campaign:'December native review',arm}));
    profiles.load(l);
    profiles.activate(l,arm);
    const p=l.four[arm], expected=plan.fyld[arm], binary=path.join(runtime.source,'codex.exe');
    if (p.hooksSha256!==expected.hooks || p.dispatcherSha256!==expected.dispatcher || profiles.hashFile(binary)!==runtime.files['codex.exe']) throw new Error('The review inputs differ from the freeze receipt.');
    console.log('In Codex, open /hooks and review the four commands below. Exit Codex when finished. A zero-turn check follows.');
    for (const h of expected.native.hooks) console.log(h.command);
    const opt=gp.options(l,p.home,arm,'native-review',false);
    invoke(binary,[...opt.args,'--no-alt-screen'],{...opt.spawn,windowsHide:false,timeout:5*minutes});
  } finally {
    try { if (l.four) profiles.activate(l,'stock'); }
    finally { fs.closeSync(fd); fs.unlinkSync(lock); }
  }
  control('--check',arm);
}
async function main([action='status',arm,...extra]) {
  process.env.FYLD_GPT_PROFILE=plan.sharedProfile;
  process.env.PATH=runtime.source+path.delimiter+process.env.PATH;
  if (extra.length || (arm && !['check','review'].includes(action))) throw new Error(usage);
  if (['help','--help','-h'].includes(action)) return console.log(usage);
  if (action==='test') return quickTests();
  if (action==='prepare') return invoke(process.execPath,[path.join(__dirname,'stage.cjs')]);
  if (!fs.existsSync(controller)) throw new Error('Stage the frozen inputs with node follow-up/overnight-2026-12-04/stage.cjs.');
  if (action==='status') return show(state());
  if (action==='smoke') return smoke();
  if (action==='recover') return control('--recover');
  if (action==='review') return review(arm);
  if (action==='check') {
    if (arm && !arms.includes(arm)) throw new Error('Unknown arm '+arm);
    await smoke();
    const failures=[];
    for (const a of arm?[arm]:arms) { try {control('--check',a);} catch(e) {failures.push(a+' '+e.message);} }
    if (failures.length) throw new Error(failures.join(', '));
    return;
  }
  if (!['start','resume'].includes(action)) throw new Error(usage);
  if (state().owner) throw new Error('The disposable profile is busy. Use status to see the owner.');
  if (action==='start') startWindow(outputs,Date.now());
  if (!(Date.now()<Date.parse(state().deadlineUtc))) {
    console.log('Test window closed. No trials or reviews started.');
    process.exitCode=2;
    return;
  }
  await smoke();
  for (const a of arms) if (!ready(state(),a)) {
    try { control('--check',a); } catch(e) { console.error(a+': '+e.message); }
  }
  for (;;) {
    const s=state();
    if (s.owner || [s.audit,s.read1].some(l=>l.blocks.some(b=>b.pending))) control('--recover');
    const current=state();
    const missingGrade=current.audit.rows.find(r=>!current.grades.coding?.[r.stage+'/'+r.run]);
    if (missingGrade) {
      invoke(process.execPath,[path.join(stage,'decision-grade.cjs'),'--four-way']);
      if (!state().grades.coding?.[missingGrade.stage+'/'+missingGrade.run]) throw new Error('Independent grade missing for '+missingGrade.run);
    }
    const {cell,reason,complete}=next(current,Date.now());
    if (!cell) {
      console.log(reason);
      if (!complete) process.exitCode=2;
      return;
    }
    const [work,which,repeat]=cell;
    if (['deployed','candidate'].includes(which)) {
      try { control('--check',which); }
      catch (e) {
        if (ready(state(),which)) throw e;
        console.error(which+' needs native review. Continuing with the ready profiles.');
        continue;
      }
    }
    console.log('Starting',work,repeat,which);
    control('--run',work,which,String(repeat));
  }
}
if (require.main===module) main(process.argv.slice(2)).catch(e=>{console.error(e.message);process.exitCode=1;});
module.exports={next,ready,startWindow};
