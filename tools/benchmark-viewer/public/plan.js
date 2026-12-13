'use strict';
function resolveTrial(input,available){
  const {prompt,fixture,mode,models,effort,repeats,trees,baseline,timeout,cap,clientCap,seed}=input;
  const allowed=['codex/gpt-6-luna','claude/claude-haiku-5-5'];
  const valid=(ok,message)=>{if(!ok)throw Error(message)};
  valid(typeof prompt==='string'&&prompt.trim()&&prompt.length<=8000&&!/(?:sk-[a-z0-9]{10}|bearer\s|api[_-]?key\s*[:=]|password\s*[:=])/i.test(prompt),'Enter a non-secret task of 1–8,000 characters');
  valid(['handover','repairs'].includes(fixture)&&['queue','ordinary'].includes(mode)&&['high','medium'].includes(effort),'Unknown fixture or settings');
  valid(Array.isArray(models)&&models.length&&models.every(m=>allowed.includes(m))&&new Set(models).size===models.length,'Choose distinct models');
  valid(Array.isArray(trees)&&trees.length&&trees.includes(baseline),'Choose builds and a selected baseline');
  const builds=Array.from(new Set(trees)).map(tree=>available.find(b=>b.tree===tree));
  valid(builds.every(Boolean),'Tree unavailable');
  valid(Number.isInteger(seed)&&seed>=0&&seed<=1e6&&Number.isInteger(repeats)&&repeats>=1&&repeats<=5,'Check seed or repeats (1–5)');
  valid(Number.isInteger(timeout)&&timeout>=10&&timeout<=900,'Timeout must be 10–900 seconds');
  const roles=mode==='queue'?['worker','peer','reader']:['worker','reader'];
  const order=[];
  const perCase=roles.length*25;
  for(const client of models)for(let repeat=1;repeat<=repeats;repeat++){
    for(let i=0;i<builds.length;i++){
      const build=builds[(i+repeat-1)%builds.length];
      order.push({client,repeat,tree:build.tree,reserveCents:perCase});
    }
  }
  const reservation=perCase*order.length;
  valid([cap,clientCap].every(n=>Number.isSafeInteger(n)&&n>0&&n<=10000),'Caps must be integer cents up to 10,000');
  valid(reservation<=cap&&reservation/models.length<=clientCap,'Reservation exceeds total or client cap');
  return {schema:1,provider:'simulated-v1',prompt,fixture,fixtureRevision:1,seed,mode,models,effort,repeats,trees:builds.map(b=>b.tree),
    baseline,builds,roles,script:mode==='queue'?['save plan','wait for owner','approve','claim','stop','handover','read']:['implement','read'],
    tools:['fixture read','fixture write','public test'],installation:'disposable home',profile:'offline',
    grader:'qualitative',timeout,cap,clientCap,order,reservation,maximumSeconds:order.length*timeout};
}
if(typeof module!=='undefined')module.exports={resolveTrial};
