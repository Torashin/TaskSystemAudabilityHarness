'use strict';
const assert = require('node:assert/strict');
const { Worker, isMainThread, workerData } = require('node:worker_threads');
const { spawnSync } = require('node:child_process');

const budget = {
  quick: { setupSeconds:300, targetSeconds:55*60, hardSeconds:59*60 },
  full: { setupSeconds:900, targetSeconds:20*3600, hardSeconds:24*3600 }
};

budget.calibration=budget.quick;

function clock(kind, startedAt, now=Date.now()) {
  assert(Number.isSafeInteger(startedAt) && startedAt <= now, 'Invalid campaign start');
  const { targetSeconds, hardSeconds } = budget[kind];
  return { startedAt, targetAt:startedAt+targetSeconds*1000, deadline:startedAt+hardSeconds*1000 };
}

// Keep time for a final receipt and for terminating a blocked process tree.
function fits(plan, row, now=Date.now()) {
  if (plan.kind==='calibration') {
    const group=plan.rows.filter(r=>r.repeat===row.repeat && r.round>=row.round);
    return now<plan.clock.targetAt && now+require('./matrix.cjs').roundSeconds(group)*1000<=plan.clock.deadline-60000;
  }
  const remaining = plan.rows.filter(r=>r.pair===row.pair && r.order>=row.order);
  const seconds = remaining.reduce((n,r)=>n+r.seconds+r.overheadSeconds,0);
  const first = plan.rows.find(r=>r.pair===row.pair);
  return (first.id!==row.id || now<plan.clock.targetAt) && now+seconds*1000 <= plan.clock.deadline-60000;
}

// Synchronous grading and the native headless launcher can block the main event loop.
function watch(stopAt) {
  assert(Date.now()<stopAt, 'Campaign time exhausted. Use report to inspect retained evidence.');
  const timer = new Worker(__filename,{workerData:{matchedStopAt:stopAt}});
  timer.unref();
  return timer;
}

if (!isMainThread && workerData?.matchedStopAt) {
  function tick() {
    const left = workerData.matchedStopAt-Date.now();
    if (left>0) return setTimeout(tick,Math.min(left,1000));
    const result = spawnSync('taskkill.exe',['/PID',String(process.pid),'/T','/F'],{windowsHide:true,timeout:10000});
    if (result.status!==0) process.kill(process.pid,'SIGKILL');
  }
  tick();
}

module.exports = { budget, clock, fits, watch };
