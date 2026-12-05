'use strict';

// Stage December's deployed bytes and controller beside the November study.
const fs = require('node:fs');
const path = require('node:path');
const { createHash } = require('node:crypto');
const runtime = require('../../kept-data/2026-12-04-runtime.json');
const freeze = require('../../kept-data/2026-12-04-freeze.json');
const project = path.resolve(__dirname, '../..');
const old = path.join(project, 'follow-up/fyld-queue');
const priorStage = path.join(project, 'private/overnight-2026-12-04-v2');
const stage = path.join(project, 'private/overnight-2026-12-04-v3');
const receipt = require('../../kept-data/2026-12-04-candidate.json');
const read = file => JSON.parse(fs.readFileSync(file, 'utf8'));
const sha = bytes => createHash('sha256').update(bytes).digest('hex');
const digest = file => sha(fs.readFileSync(file));
function replace(text, before, after) {
  if (text.split(before).length !== 2) throw new Error('Controller source changed at ' + before);
  return text.replace(before, () => after);
}

const output = path.join(stage, 'four-way');
const original = read(path.join(old, 'four-way/profiles.json')).deployed;
const external = require('../../kept-data/2026-12-04-first-preflight.json').stock.extra[0].path;
const zip = path.join(priorStage,'deployed.zip'), pin = path.join(priorStage,'four-way/profiles.json');
if (!fs.existsSync(pin) || digest(pin) !== runtime.profilesSha256 || digest(zip) !== freeze.inputs.zip) throw new Error('Restore the December frozen profiles and deployed archive named in the freeze receipt.');
const availableBinary = path.join(runtime.source,'codex.exe'), codexSha = runtime.files['codex.exe'];
for (const [name, expected] of Object.entries(runtime.files)) {
  if (digest(path.join(runtime.source,name)) !== expected) throw new Error('The installed Codex bundle changed at '+name);
}
if (fs.existsSync(path.join(output,'protocol.json'))) {
  console.log('The trial protocol is already frozen. Use run.cjs status or resume.');
  process.exit(0);
}
fs.mkdirSync(output,{recursive:true});
fs.copyFileSync(pin,path.join(output,'profiles.json'));
const previous = runtime.baselineUSD;
const bindings = 'four-way-december-2026-12-04-v2';
for (const name of fs.readdirSync(old).filter(n => n.endsWith('.cjs') && !n.endsWith('.test.cjs'))) {
  let src = fs.readFileSync(path.join(old, name), 'utf8');
  if (name === 'gpt-four-way-profile.cjs') {
    src = replace(src, "path.join(project, 'private/four-way-benchmark/deployed-65e02ddef55ade24.zip')", JSON.stringify(zip));
    src = replace(src, original.archiveSha256, digest(zip));
    src = replace(src, original.manifest, freeze.inputs.manifest);
    src = replace(src, 'rows.length !== 1390', 'rows.length !== ' + freeze.inputs.files);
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
    src = replace(src, "  const codexBinary = fs.realpathSync(", "  if (fs.existsSync(file('window'))) files.push(file('window'));\n  const codexBinary = fs.realpathSync(");
    src = replace(src, 'previous = 1.7498506078', 'previous = ' + previous);
    src = replace(src, 'historical = budget()', 'historical = previous');
    src = replace(src, 'const next = order.find(a => !report.rows.some', 'const next = order.find(a => checks[a]?.startup?.valid && !report.rows.some');
    src = replace(src, "const ready = assertReady(), root", "const slotMinutes = w === 'read1' ? 4 : 9;\n    if (Date.now() + slotMinutes * 60000 > Date.parse(fs.existsSync(file('window')) ? read(file('window')).deadlineUtc : " + JSON.stringify(receipt.deadlineUtc) + ") - 10 * 60000) throw new Error('No time for the trial and grading');\n    if (sig.codexSha256 !== '" + codexSha + "') throw new Error('December Codex binary changed');\n    const ready = assertReady(), root");
    src = replace(src, "  const scratch = fs.mkdtempSync(path.join(l.root, '" + bindings + "/check-'))", "  const checksFile = file('preflight');\n  if (fs.existsSync(checksFile)) { const checked = read(checksFile); delete checked[arm]; save(checksFile, checked); }\n  const scratch = fs.mkdtempSync(path.join(l.root, '" + bindings + "/check-'))");
    src = replace(src, "'private/four-way-benchmark/runs'", "'private/overnight-2026-12-04-v3/runs'");
  }
  if (name === 'gpt-four-way-grade.cjs') src = replace(src, "../study-002/measures/plain_language.cjs", "../../follow-up/study-002/measures/plain_language.cjs");
  if (name === 'decision-grade.cjs') src = replace(src, "if (!['queue', 'research'].includes(row.kind)", "if (row.workload === 'read1' || !['queue', 'research'].includes(row.kind)");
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
fs.writeFileSync(path.join(stage, 'inputs.json'), JSON.stringify({ previous, codexSha, availableBinary, manifest: freeze.inputs.manifest, zip: freeze.inputs.zip, files: freeze.inputs.files }, null, 2));
console.log(fs.readFileSync(path.join(stage, 'inputs.json'), 'utf8'));
