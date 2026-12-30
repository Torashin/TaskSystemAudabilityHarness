'use strict';
// Documents from begin to finish: Office files and files outside Git are listed, compared and checked.
const { test, after } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { spawnSync } = require('node:child_process');
const { zip, run, para, list, word } = require('./office-fixture.js');
const CLI = path.resolve(__dirname, '..', 'task.js');
const HOME = fs.mkdtempSync(path.join(os.tmpdir(), 'doc-tracking-home-'));
after(() => fs.rmSync(HOME, { recursive: true, force: true }));
const env = { ...Object.fromEntries(Object.entries(process.env).filter(([k]) => !/^(GIT_|CLAUDE_|CODEX_|ECC_)/i.test(k))), USERPROFILE: HOME, HOME };
const cli = (cwd, ...args) => spawnSync(process.execPath, [CLI, ...args], { cwd, env, encoding: 'utf8', windowsHide: true });

/** A folder holding project/ (a Git repository when asked) and reports/ beside it. */
function workspace(t, git) {
  const top = fs.realpathSync.native(fs.mkdtempSync(path.join(os.tmpdir(), 'doc-tracking-')));
  t.after(() => fs.rmSync(top, { recursive: true, force: true }));
  const project = path.join(top, 'project'), reports = path.join(top, 'reports');
  fs.mkdirSync(project); fs.mkdirSync(reports);
  if (git) for (const args of [['init', '-q'], ['config', 'user.name', 'T'], ['config', 'user.email', 't@example.invalid'], ['commit', '-q', '--allow-empty', '-m', 'base']]) assert.equal(spawnSync('git', args, { cwd: project, env }).status, 0);
  return { project, reports };
}
const record = project => { const dir = path.join(project, 'task_list/done'); return fs.readFileSync(path.join(dir, fs.readdirSync(dir)[0]), 'utf8'); };
const ok = result => { assert.equal(result.status, 0, result.stderr); return result.stdout; };

for (const git of [true, false]) {
  test(`a Word report outside the project is listed and compared (${git ? 'Git' : 'no Git'})`, t => {
    const { project, reports } = workspace(t, git);
    const file = path.join(reports, 'memo.docx');
    fs.writeFileSync(file, word(para(run('Drift was 0.35 mrad.')) + para(run('Unchanged.'))));
    fs.writeFileSync(path.join(reports, 'untouched.txt'), 'same');
    assert.match(ok(cli(project, 'begin', 'Edit memo', '--files', '../reports/**')), /Copies of 2 documents .* kept until finish/);
    fs.writeFileSync(file, word(para(run('Drift was 0.42 mrad in 12 runs.')) + para(run('Unchanged.')) + para(`<w:ins w:author="Claude">${run('We leverage it.')}</w:ins>`)));
    fs.writeFileSync(path.join(reports, 'chart.png'), 'png');
    ok(cli(project, 'finish', '--checked', 'compared with the results table -> 2 numbers match'));
    const text = record(project);
    assert.match(text, /- \.\.\/reports\/memo\.docx \(changed, \+2 -1 paragraphs\)/);
    assert.match(text, /- \.\.\/reports\/chart\.png \(new\)/);
    assert.doesNotMatch(text, /untouched/);
    assert.match(text, /memo\.docx: tracked changes 1 \(Claude 1\)/);
    assert.match(text, /numbers new to \.\.\/reports\/memo\.docx, each needs a source: 2 \(0\.42, 12\)/);
    assert.match(text, /prose patterns: 1 in .*leverage/);
    assert.doesNotMatch(text, /other checks not run|complexity|duplicate/);
    assert.deepEqual(fs.readdirSync(git ? path.join(project, '.git/harness-task-baselines') : path.join(project, 'task_list/.baselines')).filter(name => name !== '.gitignore'), []);
  });
}

test('damage is named once before closing, then accepted', t => {
  const { project, reports } = workspace(t, true);
  const file = path.join(reports, 'manual.docx'), pdf = path.join(reports, 'manual.pdf');
  const lists = ids => ids.map(id => para(run('Step ' + id), list(id))).join('');
  fs.writeFileSync(file, word(lists(['1', '2', '3', '4', '5', '6'])));
  fs.writeFileSync(pdf, 'pdf');
  fs.utimesSync(pdf, new Date(2020, 1, 1), new Date(2020, 1, 1));
  ok(cli(project, 'begin', 'Edit manual', '--files', '../reports/manual.docx'));
  fs.writeFileSync(file, word(lists(['1', '1', '1', '1', '1', '1']) + para(run('See Error! Reference source not found.'))));
  const refused = cli(project, 'finish', '--checked', 'read back -> as intended');
  assert.equal(refused.status, 1);
  assert.match(refused.stderr, /1 broken references \(0 at begin\)/);
  assert.match(refused.stderr, /6 separate lists to 1/);
  assert.match(refused.stderr, /manual\.pdf is older than manual\.docx/);
  ok(cli(project, 'finish', '--checked', 'read back -> as intended'));
  assert.match(record(project), /out-of-date PDF: \.\.\/reports\/manual\.pdf/);
});

test('a document open in Office is reported, and one saved unchanged is not listed', t => {
  const { project, reports } = workspace(t, true);
  const [open, same] = ['report one.docx', 'same.docx'].map(name => path.join(reports, name));
  for (const file of [open, same]) fs.writeFileSync(file, word(para(run('Text'))));
  ok(cli(project, 'begin', 'Edit', '--files', '../reports/report one.docx'));
  ok(cli(project, 'files', 'add', '../reports/same.docx'));
  fs.writeFileSync(open, word(para(run('Other text'))));
  fs.writeFileSync(same, fs.readFileSync(same));
  fs.writeFileSync(path.join(reports, '~$port one.docx'), '');
  ok(cli(project, 'finish', '--checked', 'read back -> as intended'));
  assert.match(record(project), /report one\.docx: open in Office/);
  assert.doesNotMatch(record(project), /same\.docx \(/);
});

test('a workbook in the repository is compared by cell, not listed as 0 lines', t => {
  const { project } = workspace(t, true);
  const book = value => zip({
    'xl/workbook.xml': '<workbook><sheets><sheet name="Runs" r:id="r1"/></sheets></workbook>',
    'xl/_rels/workbook.xml.rels': '<Relationships><Relationship Id="r1" Target="worksheets/sheet1.xml"/></Relationships>',
    'xl/worksheets/sheet1.xml': `<worksheet><sheetData><row><c r="A1"><v>1</v></c><c r="B1"><v>${value}</v></c></row></sheetData></worksheet>`,
  });
  fs.writeFileSync(path.join(project, 'runs.xlsx'), book(2));
  ok(cli(project, 'begin', 'Edit', '--files', 'runs.xlsx'));
  fs.writeFileSync(path.join(project, 'runs.xlsx'), book(3));
  ok(cli(project, 'finish', '--checked', 'read back -> B1 is 3'));
  assert.match(record(project), /## Files\n\n- runs\.xlsx \(changed, \+1 -1 cells\)\n\n/);
});

test('begin shows the settled decisions in the project README, and nothing without them', t => {
  const { project } = workspace(t, true);
  assert.doesNotMatch(ok(cli(project, 'begin', 'One', '--files', 'a.py')), /Settled/);
  ok(cli(project, 'finish', '--checked', 'x -> y'));
  fs.writeFileSync(path.join(project, 'README.md'), '# P\n\n## Decisions\n\nIntro line.\n\n- Replaced: 15 Dec: rename them.\n- 16 Dec: keep the old file names.\n\n## Other\n\n- not this\n');
  const out = ok(cli(project, 'begin', 'Two', '--files', 'a.py'));
  assert.match(out, /settled decisions[^\n]*\n- 16 Dec: keep the old file names\.\n/);
  assert.doesNotMatch(out, /not this|Intro line|rename them/);
});

test('documents that cannot be read never leave a task open', t => {
  const { project, reports } = workspace(t, true);
  const file = path.join(reports, 'memo.docx'), store = path.join(project, '.git/harness-task-baselines');
  fs.writeFileSync(file, word(para(run('Text'))));
  const listed = '../reports/memo.docx' + (process.platform === 'win32' ? ',//nosuch.invalid/share/a.docx' : '');
  ok(cli(project, 'begin', 'Lost copy', '--files', listed));
  const [folder] = fs.readdirSync(store).filter(name => name.endsWith('-documents'));
  for (const name of fs.readdirSync(path.join(store, folder))) if (name.endsWith('.docx')) fs.rmSync(path.join(store, folder, name));
  fs.utimesSync(file, new Date(), new Date(Date.now() + 5000));
  ok(cli(project, 'finish', '--checked', 'x -> y'));
  ok(cli(project, 'begin', 'Broken index', '--files', listed));
  const [next] = fs.readdirSync(store).filter(name => name.endsWith('-documents'));
  fs.writeFileSync(path.join(store, next, 'index.json'), '{"half');
  ok(cli(project, 'finish', '--checked', 'x -> y'));
});

test('copies kept outside Git are ignored, and still used and removed if the folder becomes a repository', t => {
  const { project } = workspace(t, false);
  fs.writeFileSync(path.join(project, 'memo.docx'), word(para(run('Old text'))));
  ok(cli(project, 'begin', 'Edit', '--files', 'memo.docx'));
  const git = (...args) => spawnSync('git', args, { cwd: project, env, encoding: 'utf8' });
  git('init', '-q'); git('config', 'user.name', 'T'); git('config', 'user.email', 't@example.invalid');
  git('add', '-A');
  assert.doesNotMatch(git('ls-files').stdout, /\.baselines/);
  git('commit', '-qm', 'base');
  fs.writeFileSync(path.join(project, 'memo.docx'), word(para(run('New text'))));
  ok(cli(project, 'finish', '--checked', 'x -> y'));
  assert.match(record(project), /memo\.docx \(changed, \+1 -1 paragraphs\)/);
  assert.ok(!fs.existsSync(path.join(project, 'task_list/.baselines/00-documents')));
});

test('copies follow a renumbered record, and copies from a deleted board are not reused', t => {
  const { project, reports } = workspace(t, true);
  const file = path.join(reports, 'memo.docx');
  const save = text => fs.writeFileSync(file, word(para(run(text))));
  const first = () => { ok(cli(project, 'begin', 'First', '--files', 'a.py')); ok(cli(project, 'finish', '--checked', 'x -> y')); };
  const done = name => fs.readFileSync(path.join(project, 'task_list/done', name), 'utf8');
  save('One');
  first();
  ok(cli(project, 'begin', 'Edit', '--files', '../reports/memo.docx'));
  fs.rmSync(path.join(project, 'task_list'), { recursive: true });
  save('Two, before the new task');
  first();
  ok(cli(project, 'begin', 'Edit again', '--files', '../reports/memo.docx'));
  ok(cli(project, 'finish', '--checked', 'x -> y'));
  assert.match(done('01_edit_again.md'), /## Files\n\n- none changed/);
  ok(cli(project, 'begin', 'Third', '--files', '../reports/memo.docx'));
  save('Three');
  ok(cli(project, 'finish', '--checked', 'x -> y'));
  assert.match(done('02_third.md'), /memo\.docx \(changed, \+1 -1 paragraphs\)/);
});

test('a failed copy never shares its number, a ~ path is found, and a document with no copy is not given figures', t => {
  const { project, reports } = workspace(t, true), { capture, report } = require('../doc-tracking.js'), taskRoot = path.join(project, 'task_list');
  const file = name => path.join(reports, name), real = fs.copyFileSync;
  for (const name of ['a.md', 'b.md', 'c.md']) fs.writeFileSync(file(name), name + ' text\n');
  fs.copyFileSync = (from, to) => { if (from === file('a.md')) throw Object.assign(new Error('denied'), { code: 'EACCES' }); return real(from, to); };
  try { capture({ root: project, taskRoot }, '01', ['../reports/a.md', '../reports/b.md']); capture({ root: project, taskRoot }, '01', ['../reports/c.md']); } finally { fs.copyFileSync = real; }
  for (const name of ['a.md', 'b.md', 'c.md']) fs.appendFileSync(file(name), 'More.\n');
  const files = report({ root: project, taskRoot }, '01', ['../reports/*.md']).files.join('\n');
  assert.match(files, /a\.md \(changed; text not compared/); assert.match(files, /b\.md \(changed, \+1 -0/); assert.match(files, /c\.md \(changed, \+1 -0/);
  fs.writeFileSync(path.join(HOME, 'home note.md'), 'One\n');
  ok(cli(project, 'begin', 'Note', '--files', '~/home note.md')); fs.appendFileSync(path.join(HOME, 'home note.md'), 'Two\n');
  ok(cli(project, 'finish', '--checked', 'x -> y')); assert.match(record(project), /home note\.md \(changed, \+1 -0/);
});

test('files outside the repository are left out of the files a queue commit claims', () => {
  const { claimedFiles } = require('../verified-check.js');
  assert.deepEqual(claimedFiles(path.resolve(__dirname, '../../..'), 'x\n---\nfiles:\n  - harness/README.md\n  - ../reports/a.docx\n'), ['harness/README.md']);
});
