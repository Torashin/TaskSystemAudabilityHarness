'use strict';
// Context re-sent per model step, from a session's Claude transcript: each step re-sends the whole
// conversation, so the median and largest context say what one more step costs. A session's
// subagents write their own transcripts in <session>/subagents/, counted separately.
//   node context.cjs <session id>
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');

function steps(file) {
  const seen = new Set(), sizes = [];
  for (const line of fs.readFileSync(file, 'utf8').split('\n')) {
    if (!line.includes('"assistant"')) continue;
    const m = JSON.parse(line).message;
    if (!m?.usage || seen.has(m.id)) continue;
    seen.add(m.id);
    sizes.push((m.usage.input_tokens || 0) + (m.usage.cache_read_input_tokens || 0) + (m.usage.cache_creation_input_tokens || 0));
  }
  return sizes;
}
const summary = sizes => {
  const s = [...sizes].sort((x, y) => x - y);
  return { steps: s.length, median: s.length ? s[Math.floor(s.length / 2)] : 0, max: s.length ? s[s.length - 1] : 0 };
};

function context(session) {
  const projects = path.join(os.homedir(), '.claude', 'projects');
  for (const dir of fs.readdirSync(projects)) {
    const file = path.join(projects, dir, session + '.jsonl');
    if (!fs.existsSync(file)) continue;
    const sub = path.join(projects, dir, session, 'subagents');
    const subs = fs.existsSync(sub) ? fs.readdirSync(sub).filter(f => f.endsWith('.jsonl')).map(f => summary(steps(path.join(sub, f)))) : [];
    return { main: summary(steps(file)), subagents: subs };
  }
  return null;
}

if (require.main === module) console.log(JSON.stringify(context(process.argv[2]), null, 2));
module.exports = { context };
