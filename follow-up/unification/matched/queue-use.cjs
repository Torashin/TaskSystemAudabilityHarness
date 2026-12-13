'use strict';
const fs = require('node:fs');
const path = require('node:path');
const { readFile } = require('../drivers/one-turn.cjs');

const guide = /(?:^|[\\/])experiment-queue[\\/]+SKILL\.md\b/i;
function consultation(tool,input) {
  if (tool === 'Skill') return input.skill === 'experiment-queue';
  if (tool === 'Read') return guide.test(input.file_path || '');
  if (!['PowerShell','Bash','command'].includes(tool)) return false;
  return String(input.command || '').split(/;|&&|\r?\n/).some(part =>
    /(?:^|[\s'"])(?:Get-Content|cat|type|head|more|gc)\s/i.test(part) && guide.test(part));
}

function trace(events) {
  const hits = [], pending = new Map();
  for (const [i,e] of events.entries()) {
    if (e.type === 'command' && consultation('command',e)) hits.push({line:i+1,tool:'command',exit:e.exitCode});
    if (!Array.isArray(e.message?.content)) continue;
    for (const block of e.message.content) {
      if (block.type==='tool_use' && consultation(block.name,block.input || {})) {
        const hit={line:i+1,tool:block.name,id:block.id};
        hits.push(hit);
        if (block.id) pending.set(block.id,hit);
      }
      if (block.type==='tool_result' && pending.has(block.tool_use_id)) {
        pending.get(block.tool_use_id).exit=block.is_error ? 1 : 0;
        pending.delete(block.tool_use_id);
      }
    }
  }
  return hits;
}

function queueUse(s,roles) {
  const journal = readFile(s.repo,'task_list/.journal.log')?.toString() || '';
  const workerLogs = {};
  for (const role of Object.keys(roles)) {
    const log = path.join(s.log,role+(s.provider==='codex'?'.gpt.jsonl':'.events.jsonl'));
    const lines = fs.existsSync(log) ? fs.readFileSync(log,'utf8').split(/\r?\n/).filter(Boolean) : [];
    workerLogs[role] = lines.length ? trace(lines.map(JSON.parse)) : null;
  }
  const queue = path.join(s.repo,'task_list/queue');
  const items = fs.existsSync(queue) ? fs.readdirSync(queue).filter(n=>n.endsWith('.md') && n!=='RULES.md') : [];
  return { workerLogs, items, page:!!readFile(s.repo,'task_list/SESSION.md'),
    opened:items.length>0 || !!readFile(s.repo,'task_list/SESSION.md') || / (?:planner|queue-state) /m.test(journal),
    claims:journal.split(/\r?\n/).filter(line=>/ begin \d+ .* item \S+/.test(line)).length };
}
module.exports = { trace, queueUse };
