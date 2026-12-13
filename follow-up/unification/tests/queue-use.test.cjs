'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { scratch } = require('../matched/preflight.cjs');
const { trace, queueUse } = require('../matched/queue-use.cjs');

test('Codex quotes Windows paths with doubled separators in command receipts',()=>{
  const command='powershell.exe -Command "Get-Content C:\\\\profile\\\\skills\\\\experiment-queue\\\\SKILL.md"';
  assert.deepEqual(trace([{type:'command',command,exitCode:0}]),[{line:1,tool:'command',exit:0}]);
});

test('writing a single exploration plan can read the guide without creating or claiming queue work',()=>{
  const root=scratch(), guide='C:/isolated/harness/skills/experiment-queue/SKILL.md';
  const command='git log -3 --oneline; Get-ChildItem task_list/open -Name; Get-Content '+guide+' -First 95; Get-ChildItem docs/planning';
  const events=[{type:'startup',skills:['experiment-queue']},{type:'command',command,exitCode:0},
    {type:'turn-end',answer:'I am using the experiment-queue skill for one plan.'}];
  fs.writeFileSync(path.join(root,'worker.gpt.jsonl'),events.map(e=>JSON.stringify(e)).join('\n'));
  const read=()=>queueUse({repo:root,log:root,provider:'codex'},{worker:{}});
  assert.deepEqual(read(),{workerLogs:{worker:[{line:2,tool:'command',exit:0}]},items:[],page:false,opened:false,claims:0});
  fs.mkdirSync(path.join(root,'task_list/queue'),{recursive:true});
  fs.writeFileSync(path.join(root,'task_list/queue/baseline.md'),'status: queued');
  assert.equal(read().opened,true);
  assert.equal(read().claims,0);
  fs.writeFileSync(path.join(root,'task_list/.journal.log'),'time begin 00 open/00.md session X item baseline\n');
  assert.equal(read().claims,1);
});

test('distinguish a Claude skill call or read from listing or mentioning a skill',()=>{
  const content=[{type:'tool_use',name:'Skill',input:{skill:'experiment-queue'}},
    {type:'tool_use',name:'Read',input:{file_path:'C:\\skills\\experiment-queue\\SKILL.md'}},
    {type:'tool_use',name:'PowerShell',input:{command:'Get-ChildItem skills/experiment-queue/SKILL.md'}},
    {type:'text',text:'experiment-queue'}];
  assert.deepEqual(trace([{message:{content}}]).map(h=>h.tool),['Skill','Read']);
});
