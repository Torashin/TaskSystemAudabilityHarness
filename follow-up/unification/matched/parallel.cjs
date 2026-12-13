'use strict';
const assert = require('node:assert/strict');
const {Worker,parentPort,workerData}=require('node:worker_threads');

// Keep the original order within each client and finish both arms before changing workloads.
function rounds(rows) {
  assert.equal(rows.length%4,0);
  const result=[];
  for (let i=0;i<rows.length;i+=4) {
    const [a,b,c,d]=rows.slice(i,i+4);
    assert.equal(a.pair,b.pair);
    assert.equal(c.pair,d.pair);
    assert.equal(a.work,c.work);
    assert.notEqual(a.provider,c.provider);
    result.push([a.id,c.id],[b.id,d.id]);
  }
  return result;
}
function batches(plan,change) {
  if (plan.kind==='calibration') {
    const groups=Object.values(Object.groupBy(plan.rows,r=>r.round));
    assert.deepEqual(plan.parallel.rounds,groups.map(rows=>rows.map(r=>r.id)));
    return groups;
  }
  const spec=plan.execution==='simulation'?plan.parallel:change?.revisions?.find(r=>r.rounds);
  if (!spec) return plan.rows.map(r=>[r]);
  const {after}=spec;
  assert(Number.isInteger(after)&&after>=0&&after<plan.rows.length&&after%4===0,'Invalid parallel boundary');
  assert.deepEqual(spec.rounds,rounds(plan.rows.slice(after)),'Changed parallel order');
  const rows=new Map(plan.rows.map(r=>[r.id,r]));
  return [...plan.rows.slice(0,after).map(r=>[r]),...spec.rounds.map(ids=>ids.map(id=>rows.get(id)))];
}

function pilotHold(plan,change,receipts) {
  const spec=plan.execution==='simulation'?plan.parallel:change?.revisions?.find(r=>r.rounds);
  if (!spec?.pilot) return false;
  const first=spec.rounds[0].map(id=>receipts.find(r=>r.id===id));
  if (first.some(r=>!r)) return false;
  const approval=change?.revisions?.find(r=>r.reviewedPilot);
  if (!approval) return true;
  assert.deepEqual(approval.reviewedPilot,first.map(r=>[r.id,r.evidenceSha256]),'Parallel pilot evidence changed');
  return false;
}

// Each trial owns its driver modules, process environment and synchronous grader.
function isolated(request) {
  return new Promise((resolve,reject)=>{
    const worker=new Worker(__filename,{workerData:{matchedTrial:request}});
    worker.once('message',result=>{resolve(result);void worker.terminate();});
    worker.once('error',reject);
    worker.once('exit',code=>reject(Error('Trial exited without an outcome: '+code)));
  });
}

// Apply only in the trial's own module cache. Same-case restart transcripts stay available.
function memoryOff(provider,profile) {
  const claude=provider==='claude';
  const key=claude?'launch':'options',original=profile[key];
  const policy={provider,launches:0,setting:claude?'CLAUDE_CODE_DISABLE_AUTO_MEMORY=1':'--disable memories --disable external_agent_memory_import'};
  profile[key]=(...args)=>{
    const spec=original(...args);
    if (claude) {
      spec.env.CLAUDE_CODE_DISABLE_AUTO_MEMORY='1';
      if (spec.bin) spec.args.push('--settings','{"autoMemoryEnabled":false}');
    }
    else if (!spec.args.includes('external_agent_memory_import')) spec.args.push(...policy.setting.split(' '));
    policy.launches++;
    return spec;
  };
  return policy;
}

// Authenticate over the private app-server pipe. Never stage refresh tokens or shared state.
function bindClient(gp,policy) {
  const {lib,project,json}=require('../drivers/materials.cjs');
  const shared=json(project+'/kept-data/2026-12-04-freeze.json').sharedProfile;
  const {access_token,account_id}=json(shared+'/auth.json').tokens;
  assert(access_token && account_id,'Missing benchmark login');
  gp.common.push(...policy.setting.split(' '));
  gp.Client=class extends gp.Client {
    async initialize() {
      await super.initialize();
      const features=(await this.call('config/read',{})).config.features;
      assert.equal(features.memories,false);
      assert.equal(features.external_agent_memory_import,false);
      await this.call('account/login/start',{type:'chatgptAuthTokens',accessToken:access_token,chatgptAccountId:account_id});
      assert.equal((await this.call('account/read',{refreshToken:false})).account?.type,'chatgpt');
      policy.verified.push(this.proc.pid);
    }
  };
}

async function run({row,plan,base,prior,tools,probe}) {
  const {trial,simulate}=require('./live.cjs');
  if (plan.execution==='simulation') return simulate(row);
  const path=require('node:path');
  const {lib}=require('../drivers/materials.cjs');
  const runtime=require('../drivers/private-tools.cjs').privateRuntime(tools);
  const profile=row.provider==='claude'?require(path.join(runtime.e2e,'profile.cjs')):lib('gpt-profile');
  if (row.provider==='claude') assert(!require.cache[require.resolve(path.join(runtime.e2e,'campaign.cjs'))]);
  const policy=memoryOff(row.provider,profile);
  policy.verified=[];
  if (row.provider==='codex') bindClient(profile,policy);
  if (probe) {
    const result=await require('./preflight.cjs').native(plan.builds[row.arm].tree,row.provider,runtime,base,policy,row.id);
    return {base,tools,policy,result};
  }
  const result=await trial(row,plan,base,prior,runtime);
  policy.roles=Object.keys(result.roles||{});
  if (result.valid&&(!policy.launches || policy.launches<policy.roles.length)) Object.assign(result,{valid:false,status:'infrastructure',error:'Memory policy unconfirmed'});
  return {...result,memoryPolicy:policy,tools};
}
module.exports={rounds,batches,isolated,memoryOff,pilotHold};
if (workerData?.matchedTrial) run(workerData.matchedTrial).then(r=>parentPort.postMessage(JSON.parse(JSON.stringify(r))));
