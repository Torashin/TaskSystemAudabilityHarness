'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { copyTools } = require('../drivers/private-tools.cjs');

function fixture() {
  const scratch = fs.mkdtempSync(path.join(os.tmpdir(), 'u2-private-tools-'));
  const original = path.join(scratch, 'original'), target = path.join(scratch, 'copy');
  const file = (name, bytes) => {
    const dest = path.join(original, name);
    fs.mkdirSync(path.dirname(dest), { recursive: true });
    fs.writeFileSync(dest, bytes);
    return dest;
  };
  const tools = { bin: file('claude.exe', Buffer.alloc(1024 * 1024 + 1, 13)), rg: file('rg.exe', 'rg'),
    node: file('node/node.exe', 'node'), python: file('python/python.exe', 'python'),
    stdio: file('clean-tools/stdio.cjs', 'stdio'), launcher: file('launcher.exe', 'controller'),
    privateRepo: path.join(original, 'denied-fixture'), privateHead: 'frozen' };
  const dll = file('python/DLLs/extension.dll', 'native Python extension');
  tools.cleanTools = path.dirname(tools.stdio);
  const script = [tools.node, tools.python].map(name => "Invoke-StudyProgram '" + name + "'").join('\n');
  file('clean-tools/pwsh.exe.ps1', script);
  file('clean-tools/git.exe.target', 'system git');
  for (const key of ['rg', 'node']) file('clean-tools/' + key + '.exe.target', tools[key]);
  return { tools, target, scratch, script, file, dll };
}

test('native grant targets are distinct copies and both command wrappers use the copies', () => {
  const { tools, target, scratch, script, file, dll } = fixture();
  const copy = copyTools(tools, target);
  for (const key of ['bin', 'rg', 'node', 'python', 'stdio']) {
    assert(path.relative(target, copy[key]).split(path.sep)[0] !== '..');
    assert.deepEqual(fs.readFileSync(copy[key]), fs.readFileSync(tools[key]));
    assert.notEqual(fs.statSync(copy[key], { bigint: true }).ino, fs.statSync(tools[key], { bigint: true }).ino);
  }
  assert.equal(fs.readFileSync(path.join(path.dirname(copy.python), 'DLLs/extension.dll'), 'utf8'), fs.readFileSync(dll, 'utf8'));
  const read = (base, name) => fs.readFileSync(path.join(base, name), 'utf8');
  assert.equal(read(copy.cleanTools, 'git.exe.target'), 'system git');
  assert.equal(read(tools.cleanTools, 'pwsh.exe.ps1'), script);
  assert.equal(read(copy.cleanTools, 'pwsh.exe.ps1'), script.replace(tools.node, copy.node).replace(tools.python, copy.python));
  for (const key of ['rg', 'node']) assert.equal(read(copy.cleanTools, key + '.exe.target'), copy[key]);
  for (const key of ['privateRepo', 'privateHead', 'launcher']) assert.equal(copy[key], tools[key]);
  file('clean-tools/node.exe.target', 'unrecognized executable');
  const mismatch = path.join(scratch, 'bad');
  assert.throws(() => copyTools(tools, mismatch), /unrecognized executable/);
});

test('a partial cache resumes and the published binaries, wrappers and directory entries are checked on reuse', () => {
  const { tools, target, scratch } = fixture();
  const pending = target + '.partial', bytes = fs.readFileSync(tools.bin);
  fs.mkdirSync(pending);
  fs.writeFileSync(path.join(pending, 'claude.exe'), bytes.subarray(0, 300000));
  const copy = copyTools(tools, target);
  assert.equal(fs.existsSync(pending), false);
  assert.deepEqual(fs.readFileSync(copy.bin), bytes);
  const original = fs.statSync(copy.bin, { bigint: true });
  assert.deepEqual(copyTools(tools, target), copy);
  assert.equal(fs.statSync(copy.bin, { bigint: true }).ino, original.ino);
  const held = path.join(scratch, 'held-rg');
  fs.renameSync(copy.rg, held);
  assert.throws(() => copyTools(tools, target), /Missing or changed tool/);
  fs.renameSync(held, copy.rg);
  const binding = path.join(copy.cleanTools, 'rg.exe.target');
  const good = fs.readFileSync(binding);
  fs.writeFileSync(binding, Buffer.alloc(good.length, 'z'));
  assert.throws(() => copyTools(tools, target), /Tool bytes changed/);
  fs.writeFileSync(binding, good);
  fs.writeFileSync(copy.rg, 'RG');
  assert.throws(() => copyTools(tools, target), /Tool bytes changed/);
  fs.writeFileSync(copy.rg, 'rg');
  fs.linkSync(copy.rg, path.join(scratch, 'other-link.exe'));
  assert.throws(() => copyTools(tools, target), /Linked or non-file tool/);
});

test('unexpected files, mismatched partial writes and directory links stop without replacing user data', () => {
  const { tools, target, scratch } = fixture(), pending = target + '.partial';
  fs.mkdirSync(pending);
  const notes = path.join(pending, 'owner-notes.txt');
  fs.writeFileSync(notes, 'keep these bytes');
  assert.throws(() => copyTools(tools, target), /Unexpected toolchain entry/);
  assert.equal(fs.readFileSync(notes, 'utf8'), 'keep these bytes');
  fs.renameSync(notes, path.join(scratch, 'owner-notes.txt'));
  const file = path.join(pending, 'claude.exe');
  fs.writeFileSync(file, 'wrong prefix');
  assert.throws(() => copyTools(tools, target), /Tool bytes changed/);
  assert.equal(fs.readFileSync(file, 'utf8'), 'wrong prefix');
  fs.renameSync(file, path.join(scratch, 'old-prefix'));
  fs.symlinkSync(tools.cleanTools, path.join(pending, 'clean-tools'), 'junction');
  assert.throws(() => copyTools(tools, target), /linked tool directory/);
  assert.equal(fs.existsSync(target), false);
});
