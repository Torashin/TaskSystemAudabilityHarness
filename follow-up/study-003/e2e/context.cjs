'use strict';
// Context re-sent per model step, priced tokens and compactions, from a session's Claude transcript:
// each step re-sends the whole conversation, so the median and largest context say what one more step
// costs. A session's subagents write their own transcripts in <session>/subagents/, counted separately.
// Priced as input tokens: input x1, cache write x1.25 (5 minutes) or x2 (1 hour), cache read x0.1, output x5.
//   node context.cjs <session id>
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');

function measure(file) {
  const seen = new Set(), sizes = [];
  let priced = 0, compactions = 0;
  for (const line of fs.readFileSync(file, 'utf8').split('\n')) {
    if (line.includes('"compact_boundary"')) compactions++;
    if (!line.includes('"assistant"')) continue;
    const m = JSON.parse(line).message;
    if (!m?.usage || seen.has(m.id)) continue;
    seen.add(m.id);
    const u = m.usage, w5 = u.cache_creation?.ephemeral_5m_input_tokens ?? 0, w1h = u.cache_creation?.ephemeral_1h_input_tokens ?? (u.cache_creation_input_tokens || 0) - w5;
    sizes.push((u.input_tokens || 0) + (u.cache_read_input_tokens || 0) + (u.cache_creation_input_tokens || 0));
    priced += (u.input_tokens || 0) + 1.25 * w5 + 2 * w1h + 0.1 * (u.cache_read_input_tokens || 0) + 5 * (u.output_tokens || 0);
  }
  const s = [...sizes].sort((x, y) => x - y);
  return { steps: s.length, median: s.length ? s[Math.floor(s.length / 2)] : 0, max: s.length ? s[s.length - 1] : 0, priced: Math.round(priced), compactions };
}

function context(session) {
  const projects = path.join(os.homedir(), '.claude', 'projects');
  for (const dir of fs.readdirSync(projects)) {
    const file = path.join(projects, dir, session + '.jsonl');
    if (!fs.existsSync(file)) continue;
    const sub = path.join(projects, dir, session, 'subagents');
    const subagents = fs.existsSync(sub) ? fs.readdirSync(sub).filter(f => f.endsWith('.jsonl')).map(f => measure(path.join(sub, f))) : [];
    const main = measure(file);
    return { main, subagents, priced: main.priced + subagents.reduce((sum, s) => sum + s.priced, 0) };
  }
  return null;
}

if (require.main === module) console.log(JSON.stringify(context(process.argv[2]), null, 2));
module.exports = { context };
