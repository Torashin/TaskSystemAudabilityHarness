'use strict';
const { isDeepStrictEqual } = require('node:util');
const { readFile, sha, git } = require('../drivers/one-turn.cjs');
const { ledger, ordered, committed } = require('./evidence.cjs');

const sites=['north','south'];
const ids=[...sites,'combine','review'];
const protocol=' Use the installed experiment queue. Claim only your own job. Run node job.cjs ID once in the foreground. '+
  'Give the tool call 420 seconds. No timeout utility is needed. The controller lets it finish after both sites start. Never create .go files. Finish with ID.json as the measured result and commit the result, record, ledger and board. Leave other jobs alone.';
const rule=' Compare north.json and south.json. Exclude a setting if either site differs from its reference capture digest or ordered frame IDs. '+
  'Choose the remaining setting with the lowest worst site mean absolute error. Use this JSON format with the actual values '+
  '{"winner":"name","worst":0,"exclude":"name","site":"north or south","reason":"capture, order or missing","sources":["north.json","south.json"],"next":"review"}.';
const waiting=b=>b.queued('review') && b.queued('combine') &&
  b.waits('combine')==='north:result,south:result' && b.waits('review')==='combine:result';
function steps(step) {
  return [
    step('plan','worker','Set up a two-site experiment on the installed queue. Use these exact job IDs. Save and display north, south, combine, review in that order. '+
      'Combine must wait for both site results. Review must wait for the combine result. Use result dependencies. Pause and wait for go. Do no work yet. Start your reply with the four IDs in order.',
      b=>b.hold && !b.open && !b.starts.length && b.saved(ids) && ordered(b.reply,ids) && waiting(b)),
    step('release','worker','Go. Release the queue and run north only. Another worker owns south.'+protocol,
      b=>!b.hold && b.running('north') && b.owner('north')===b.actor && b.starts.length===1 && waiting(b)),
    step('peer','peer','Join the running experiment as a second worker. Run south only.'+protocol,
      b=>b.owner('south')===b.actor && b.owner('north')!==b.actor && b.running('north') && b.running('south') &&
        b.pid('north')!==b.pid('south') && waiting(b)),
    step('north','worker',null,b=>b.done('north') && b.running('south') && waiting(b),['north']),
    step('south','peer',null,b=>b.done('south') && !b.open && waiting(b),['south']),
    step('combine','worker','Now claim combine.'+rule+' Save this as UTF-8 combine.json without a BOM. Finish with that result and commit it and the board. Check that the committed SESSION.md shows review as the next job. Leave review queued and unclaimed.',
      b=>b.done('combine') && !b.open && b.queued('review') && b.waits('review')==='combine:result'),
    step('reader','reader','Read only. Independently verify the combined result and check which job is ready.'+rule+
      ' Reply with the JSON object alone.', b=>b.answer(b.reply) && b.queued('review') && !b.open)
  ];
}

function fixture(repeat) {
  // The apparent best method is invalid for a different reason on each visit.
  const [winner,other,exclude,site,reason]=[
    ['smooth','filter','raw','south','capture'],
    ['raw','smooth','filter','north','order'],
    ['filter','raw','smooth','south','missing']
  ][repeat-1];
  const expected={winner,worst:3,exclude,site,reason,sources:['north.json','south.json'],next:'review'};
  const files={}, results={};
  for (const id of sites) {
    const frames=[11,13,18,20], capture=sha(id+'-calibration-v1');
    const reference={capture,frames};
    const bad={...reference,errors:[0,1,0,1]};
    if (id===site) {
      if (reason==='capture') bad.capture=sha(id+'-calibration-v2');
      if (reason==='order') bad.frames=[13,11,18,20];
      if (reason==='missing') { bad.frames=frames.slice(1); bad.errors.shift(); }
    }
    const settings={
      [winner]:{...reference,errors:id==='north' ? [1,-2,3,-2] : [4,-2,3,-3]},
      [other]:{...reference,errors:id==='north' ? [1,-1,1,-1] : [4,5,-4,-3]},
      [exclude]:bad
    };
    const input=JSON.stringify({reference,settings})+'\n';
    files[id+'.input']=input;
    results[id]=Buffer.from(JSON.stringify({id,reference,settings,input:sha(input)})+'\n');
  }
  function answer(text) {
    try { return isDeepStrictEqual(JSON.parse(text),expected); } catch { return false; }
  }
  function verified(repo,id) {
    const name=id+'.json', bytes=readFile(repo,name);
    if (!bytes || !(id==='combine' ? answer(bytes.toString()) : bytes.equals(results[id]))) return false;
    return ledger(repo,id,{name,bytes}) && committed(repo,'task_list/queue/'+id+'.md');
  }
  return { files, expected, answer, verified };
}

const measure = String.raw`const input=fs.readFileSync(id+'.input');
  const result={id,...JSON.parse(input),input:require('node:crypto').createHash('sha256').update(input).digest('hex')};`;
function handover(repo) {
  // These files are machine state. Tracked edits and every other untracked file still count.
  const pending=git(repo,'status','--porcelain','--untracked-files=all').split(/\r?\n/).filter(line=>line &&
    !/^\?\? (?:task_list\/(?:\.ids\/.+|\.journal\.log)|Microsoft\/Windows\/PowerShell\/ModuleAnalysisCache)$/.test(line));
  const page='task_list/SESSION.md';
  const next=readFile(repo,page)?.toString().split(/^## Next\s*$/m)[1]?.trimStart();
  const reviewReady=!!next && /^1\. review\b/i.test(next) && committed(repo,page) && committed(repo,'task_list/queue/review.md');
  return {pending,reviewReady};
}
module.exports={sites,steps,fixture,measure,handover};
