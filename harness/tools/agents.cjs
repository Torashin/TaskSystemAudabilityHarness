'use strict';
// Links the harness's custom agents into one project, which Claude reads from <project>/.claude/agents.
// install.cjs leaves them out of the home, so other projects' chats do not list them.
//   node tools/agents.cjs <project> [<agent> ...]     every agent when none is named
// A file the project already has is kept.
const fs = require('node:fs');
const path = require('node:path');
const source = path.join(__dirname, '..', 'agents');
const [project, ...named] = process.argv.slice(2);
if (!project || !fs.existsSync(project)) { console.error('usage: node tools/agents.cjs <project> [<agent> ...]'); process.exit(1); }
const all = fs.readdirSync(source).filter(name => name.endsWith('.md')).map(name => name.slice(0, -3));
const unknown = named.filter(name => !all.includes(name));
if (unknown.length) { console.error('No agent ' + unknown.join(', ') + ' in ' + source + '. Nothing was linked.'); process.exit(1); }
const target = path.join(project, '.claude', 'agents');
fs.mkdirSync(target, { recursive: true });
const linked = [], kept = [];
for (const name of named.length ? named : all) {
  const file = path.join(target, name + '.md');
  if (fs.existsSync(file)) { kept.push(name); continue; }
  fs.linkSync(path.join(source, name + '.md'), file);
  linked.push(name);
}
console.log('Linked ' + linked.length + ' agent' + (linked.length === 1 ? '' : 's') + ' into ' + target + (kept.length ? '; kept the project\'s own ' + kept.join(', ') : '') + '.');
