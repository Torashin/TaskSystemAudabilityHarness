'use strict';

// Stage December's deployed bytes and controller beside the November study.
const fs = require('node:fs');
const path = require('node:path');
const { createHash } = require('node:crypto');
const { execFileSync } = require('node:child_process');
const project = path.resolve(__dirname, '../..');
const old = path.join(project, 'follow-up/fyld-queue');
const stage = path.join(project, 'private/overnight-2026-12-04-v2');
const receipt = require('../../kept-data/2026-12-04-candidate.json');
const read = file => JSON.parse(fs.readFileSync(file, 'utf8'));
const sha = bytes => createHash('sha256').update(bytes).digest('hex');
const digest = file => sha(fs.readFileSync(file));
function replace(text, before, after) {
  if (text.split(before).length !== 2) throw new Error('Controller source changed at ' + before);
  return text.replace(before, () => after);
}

const output = path.join(stage, 'four-way'), snapshot = path.join(stage, 'snapshot');
fs.mkdirSync(output, { recursive: true });
const original = read(path.join(old, 'four-way/profiles.json')).deployed;
const sources = Object.keys(read(original.sourceManifest)).sort();
// Native discovery found a synced skill added after the November archive.
const first = require('../../kept-data/2026-12-04-first-preflight.json');
const external = first.stock.extra[0].path;
const skillFolder = path.dirname(external);
if (path.basename(skillFolder) !== 'artifact-emulator' || !skillFolder.startsWith(path.join(project, 'harness/skills/synced') + path.sep)) throw new Error('Unexpected skill location');
for (const file of fs.readdirSync(skillFolder, { recursive: true, withFileTypes: true })) {
  if (file.isSymbolicLink()) throw new Error('Unpinned skill link');
  if (file.isFile()) sources.push(path.relative(project, path.join(file.parentPath, file.name)).replaceAll('\\','/'));
}
sources.sort();
const tracked = execFileSync('git', ['ls-files', '--', 'harness'], { cwd: project, encoding: 'utf8' }).trim().split('\n');
if (tracked.some(name => !sources.includes(name.trim()))) throw new Error('New deployed file needs inclusion');
const rows = {};
for (const rel of sources) {
  if (!rel.startsWith('harness/') || rel.includes('..')) throw new Error('Bad deployed file path');
  const bytes = fs.readFileSync(path.join(project, rel)), dest = path.join(snapshot, rel);
  fs.mkdirSync(path.dirname(dest), { recursive: true });
  fs.writeFileSync(dest, bytes);
  rows[rel] = sha(bytes);
}
if (rows['harness/generated/INSTRUCTIONS.md'] !== digest(path.join(process.env.USERPROFILE, '.codex/AGENTS.md'))) throw new Error('Installed instructions differ');
const manifest = path.join(snapshot, 'benchmark-source-manifest.json');
fs.writeFileSync(manifest, JSON.stringify(rows));
const zip = path.join(stage, 'deployed.zip');
if (!fs.existsSync(zip)) execFileSync(path.join(process.env.SystemRoot, 'System32/tar.exe'), ['-a', '-cf', zip, '-C', snapshot, 'benchmark-source-manifest.json', 'harness']);

const previous = require(path.join(old, 'gpt-four-way.cjs')).allowance(['ordinary','audit','research'].map(w => read(path.join(old, 'four-way', w + '.json'))));
const availableBinary = execFileSync('where.exe', ['codex.exe'], {encoding:'utf8'}).trim().split(/\r?\n/)[0];
const codexSha = digest(availableBinary);
const bindings = 'four-way-december-2026-12-04-v2';
for (const name of fs.readdirSync(old).filter(n => n.endsWith('.cjs') && !n.endsWith('.test.cjs'))) {
  let src = fs.readFileSync(path.join(old, name), 'utf8');
  if (name === 'gpt-four-way-profile.cjs') {
    src = replace(src, "path.join(project, 'private/four-way-benchmark/deployed-65e02ddef55ade24.zip')", JSON.stringify(zip));
    src = replace(src, original.archiveSha256, digest(zip));
    src = replace(src, original.manifest, digest(manifest));
    src = replace(src, 'rows.length !== 1390', 'rows.length !== ' + sources.length);
    src = src.replaceAll("path.join(l.root, 'four-way')", "path.join(l.root, '" + bindings + "')");
  }
  if (name === 'gpt-four-way-skills.cjs' || name === 'gpt-four-way.cjs') src = src.replaceAll("path.join(l.root, 'four-way/", "path.join(l.root, '" + bindings + "/");
  if (name === 'gpt-four-way-skills.cjs') {
    src = replace(src, "const target = arm === 'candidate' ? installed : original", "const controls = [...(original || []), {path:" + JSON.stringify(external) + ",enabled:false}];\n  const target = arm === 'restore' ? original : arm === 'candidate' ? installed : controls");
    src = replace(src, '[comparable(original), comparable(installed)]', '[comparable(original), comparable(installed), comparable(controls)]');
    src = replace(src, "c => apply(c, l, 'stock')", "c => apply(c, l, 'restore')");
  }
  if (name === 'gpt-four-way.cjs') {
    src = replace(src, "workloads = ['ordinary', 'audit', 'research']", "workloads = ['ordinary', 'audit', 'research', 'read1']");
    src = replace(src, 'order = runOrder(repeat)', "order = w === 'read1' ? [...arms].reverse() : runOrder(repeat)");
    src = replace(src, "row.workload === 'research' || row.jobs", "row.workload === 'read1' || row.workload === 'research' || row.jobs");
    src = replace(src, "execFileSync(process.execPath, [path.join(__dirname, 'decision-grade.cjs')", "if (w !== 'read1') execFileSync(process.execPath, [path.join(__dirname, 'decision-grade.cjs')");
    src = replace(src, "files.push(path.join(study, 'study-008/queued.cjs')", "files.push(path.join(project, 'kept-data/2026-12-04-read1.json'), path.join(project, 'follow-up/overnight-2026-12-04/read1.cjs'), path.join(study, 'study-008/queued.cjs')");
    src = replace(src, 'previous = 1.7498506078', 'previous = ' + previous);
    src = replace(src, 'historical = budget()', 'historical = previous');
    src = replace(src, "const ready = assertReady(), root", "if (Date.now() + 9 * 60000 > Date.parse(" + JSON.stringify(receipt.deadlineUtc) + ") - 10 * 60000) throw new Error('No time for the trial and grading');\n    if (!arms.every(a => checks[a]?.startup?.valid)) throw new Error('Complete the four preflights');\n    if (sig.codexSha256 !== '" + codexSha + "') throw new Error('December Codex binary changed');\n    const ready = assertReady(), root");
    src = replace(src, "'private/four-way-benchmark/runs'", "'private/overnight-2026-12-04-v2/runs'");
  }
  if (name === 'decision.cjs') {
    src = replace(src, 'wallSeconds: 900', 'wallSeconds: 540');
    src = replace(src, 'codingSeconds: 700', 'codingSeconds: 420');
  }
  if (name === 'gpt-decision.cjs') {
    src = replace(src, 'this.deadline = this.started', "if (four?.workload === 'read1') this.limit = {...this.limit, wallSeconds:240};\n    this.deadline = this.started");
    src = replace(src, "if (kind === 'queue') data = four", "if (four?.workload === 'read1') data = await require('../../follow-up/overnight-2026-12-04/read1.cjs').recordingCards(s);\n    else if (kind === 'queue') data = four");
  }
  fs.writeFileSync(path.join(stage, name), src);
}
fs.copyFileSync(path.join(project, 'PLAN.md'), path.join(output, 'protocol.md'));
fs.writeFileSync(path.join(stage, 'inputs.json'), JSON.stringify({ previous, codexSha, availableBinary, manifest: digest(manifest), zip: digest(zip), files: sources.length }, null, 2));
console.log(fs.readFileSync(path.join(stage, 'inputs.json'), 'utf8'));
