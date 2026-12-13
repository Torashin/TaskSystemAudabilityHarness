'use strict';
const assert=require('node:assert/strict');
const fs=require('node:fs');
const os=require('node:os');
const {promisify}=require('node:util');
const run=promisify(require('node:child_process').execFile);
const GiB=2**30;
const processors=os.cpus().length;
const wait=require('node:timers/promises').setTimeout;

function ticks() {
  const values=os.cpus().map(c=>c.times);
  return {idle:values.reduce((n,t)=>n+t.idle,0),total:values.reduce((n,t)=>n+Object.values(t).reduce((a,b)=>a+b),0)};
}

async function sample() {
  const script=`
    $ErrorActionPreference='Stop'
    $m=Get-CimInstance Win32_PerfFormattedData_PerfOS_Memory
    $p=Get-CimInstance Win32_PerfFormattedData_PerfProc_Process
    @{available=$m.AvailableBytes;committed=$m.CommittedBytes;limit=$m.CommitLimit;
      processes=@($p | Select-Object Name,IDProcess,CreatingProcessID,PrivateBytes,PercentProcessorTime)} | ConvertTo-Json -Depth 3 -Compress`;
  const {stdout}=await run('powershell.exe',['-NoProfile','-NonInteractive','-Command',script],{windowsHide:true,timeout:10000});
  const {processes,...memory}=JSON.parse(stdout);
  const ids=new Set([process.pid]);
  assert(processes.some(p=>ids.has(p.IDProcess)),'Process tree unavailable');
  let size;
  do {
    size=ids.size;
    for (const p of processes) if (ids.has(p.CreatingProcessID)) ids.add(p.IDProcess);
  } while (size!==ids.size);
  const tree=processes.filter(p=>ids.has(p.IDProcess)||/vmmem|docker|wsl/i.test(p.Name));
  assert(tree.every(p=>Number.isFinite(p.PrivateBytes)&&Number.isFinite(p.PercentProcessorTime)));
  const disk=fs.statfsSync('C:/tmp/h6');
  const total=key=>tree.reduce((n,p)=>n+p[key],0);
  return {...memory,free:disk.bavail*disk.bsize,tree,bytes:total('PrivateBytes'),cpu:total('PercentProcessorTime')/processors};
}

function project(history,window,width,remaining) {
  assert(window.length>=7 && window.at(-1).at-window[0].at>=30000,'Missing sampling window');
  for (const [i,s] of window.entries()) {
    assert(!i || s.at-window[i-1].at<=6500,'Missing telemetry');
    assert([s.available,s.committed,s.limit,s.free].every(n=>Number.isFinite(n)&&n>0));
  }
  const peak=key=>Math.max(...history.map(s=>s[key]/s.width));
  const demand={cpu:peak('cpu')*width,bytes:peak('bytes')*width,disk:Math.max(GiB,peak('storage'))*remaining};
  assert(Object.values(demand).every(n=>Number.isFinite(n)&&n>=0),'Missing stress data');
  const a=window[0],b=window.at(-1);
  const busy=100*(1-(b.idle-a.idle)/(b.total-a.total));
  const reason=!(busy>=0 && busy+demand.cpu<=80)?'CPU margin':
    Math.min(b.available,b.limit-b.committed)-demand.bytes<2*GiB?'RAM margin':
    b.free-demand.disk<2*GiB?'Disk margin':null;
  return {busy,demand,reason};
}

function monitor(width) {
  const samples=[],start=Date.now();
  let failure,baseline;
  const pending=new Set();
  function take() {
    const at=Date.now(),cpu=ticks();
    const request=sample().then(data=>{
      baseline??=data;
      const bytes=Math.max(0,data.bytes-baseline.bytes,baseline.available-data.available,data.committed-baseline.committed);
      samples.push({...cpu,...data,bytes,width,at,storage:Math.max(0,baseline.free-data.free)});
    }).catch(error=>{failure='Missing telemetry '+(error.code||error.message)}).finally(()=>pending.delete(request));
    pending.add(request);
  }
  take();
  const timer=setInterval(take,5000);
  return async (minimum=0)=>{
    try {
      if (minimum) await wait(Math.max(0,start+minimum+300-Date.now()));
      clearInterval(timer);
      await Promise.all(pending);
      samples.sort((a,b)=>a.at-b.at);
      assert(samples.every((s,i)=>!i||s.at-samples[i-1].at<=6500),'Missing telemetry interval');
      assert(!failure && samples.length,failure||'No samples');
      return samples;
    } finally {clearInterval(timer);}
  };
}

async function admit(storage,batch,remaining) {
  const history=fs.readdirSync(storage.dir).filter(n=>/^(stress|load)-\d+\.json$/.test(n))
    .flatMap(n=>storage.read(n).samples);
  const window=await monitor(0)(35000);
  const decision=project(history,window,batch.length,remaining);
  storage.save('admission-'+Date.now()+'.json',{round:batch[0].round,window,...decision});
  return decision.reason;
}
module.exports={monitor,project,admit,sample};
