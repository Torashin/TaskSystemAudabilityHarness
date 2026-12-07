'use strict';
const fs = require('node:fs');
const path = require('node:path');
const assert = require('node:assert/strict');
const { lib } = require('./materials.cjs');

const stat = file => fs.lstatSync(file, { throwIfNoEntry: false });
const block = Buffer.allocUnsafe(256 * 1024), check = Buffer.allocUnsafe(block.length);

function checkBytes(fd, bytes, offset, name) {
  assert(fs.readSync(fd, check, 0, bytes.length, offset) === bytes.length &&
    bytes.equals(check.subarray(0, bytes.length)), 'Tool bytes changed: ' + name);
}

// An interrupted staging write ends at a prefix of the expected bytes. Validate that
// prefix before appending. Published caches are opened for reading only.
function syncFile(source, target, originalSize, replacement, staging) {
  const current = stat(target), size = replacement?.length ?? originalSize;
  const prior = current?.size ?? 0;
  if (current) assert(current.isFile() && current.nlink === 1, 'Linked or non-file tool: ' + target);
  assert(staging ? prior <= size : current && prior === size, 'Missing or changed tool: ' + target);
  const input = fs.openSync(source, 'r');
  try {
    const out = fs.openSync(target, current ? (prior === size ? 'r' : 'r+') : 'wx+');
    try {
      for (let offset = 0; offset < size; offset += block.length) {
        const length = Math.min(block.length, size - offset);
        const bytes = replacement ? replacement.subarray(offset, offset + length) : block.subarray(0, length);
        if (!replacement) assert.equal(fs.readSync(input, bytes, 0, length, offset), length);
        const have = Math.min(length, Math.max(0, prior - offset));
        if (have < length) {
          if (have) checkBytes(out, bytes.subarray(0, have), offset, target);
          assert.equal(fs.writeSync(out, bytes, have, length - have, offset + have), length - have);
        }
        checkBytes(out, bytes, offset, target);
      }
    } finally { fs.closeSync(out); }
  } finally { fs.closeSync(input); }
}

function wrapper(source, tools, copy) {
  for (const key of ['node', 'rg']) {
    if (source !== path.join(tools.cleanTools, key + '.exe.target')) continue;
    assert.equal(fs.readFileSync(source, 'utf8').trim(), tools[key]);
    return Buffer.from(copy[key]);
  }
  if (source !== path.join(tools.cleanTools, 'pwsh.exe.ps1')) return null;
  let script = fs.readFileSync(source, 'utf8');
  for (const key of ['node', 'python']) {
    assert(script.includes("'" + tools[key] + "'"), 'Native shell has no ' + key + ' tool binding');
    script = script.replaceAll("'" + tools[key] + "'", "'" + copy[key] + "'");
  }
  return Buffer.from(script);
}

function syncDirectory(dir, entries, staging, tools, copy) {
  const found = stat(dir);
  if (!found && staging) fs.mkdirSync(dir);
  else assert(found?.isDirectory(), 'Missing or linked tool directory: ' + dir);
  for (const name of fs.readdirSync(dir)) assert(entries.has(name), 'Unexpected toolchain entry: ' + path.join(dir, name));
  for (const [name, source] of entries) {
    const target = path.join(dir, name), info = fs.lstatSync(source);
    if (info.isDirectory()) {
      const children = new Map(fs.readdirSync(source).map(n => [n, path.join(source, n)]));
      syncDirectory(target, children, staging, tools, copy);
    } else {
      assert(info.isFile() && info.nlink === 1, 'Linked or non-file source tool: ' + source);
      syncFile(source, target, info.size, wrapper(source, tools, copy), staging);
    }
  }
}

// The native guard grants access to five tool paths per boundary. Copy them once per
// workload so repeated grants stay within Windows access-list limits.
function copyTools(tools, dir) {
  const copy = { ...tools }, entries = new Map();
  for (const key of ['bin', 'rg', 'node', 'python', 'cleanTools']) {
    const nested = key === 'python' || key === 'node';
    const source = nested ? path.dirname(tools[key]) : tools[key];
    const name = path.basename(source), target = path.join(dir, name);
    entries.set(name, source);
    copy[key] = nested ? path.join(target, path.basename(tools[key])) : target;
  }
  copy.stdio = path.join(copy.cleanTools, path.basename(tools.stdio));
  const pending = dir + '.partial', complete = Boolean(stat(dir));
  if (complete) assert(!stat(pending), 'Unexpected staging directory beside a published toolchain: ' + pending);
  syncDirectory(complete ? dir : pending, entries, !complete, tools, copy);
  if (!complete) fs.renameSync(pending, dir);
  return copy;
}

let cached;
function privateRuntime(dir) {
  if (!dir && cached) return cached;
  const runtime = lib('benchmark').runtime();
  const { ROOT } = require(path.join(runtime.e2e, 'profile.cjs'));
  const target = dir || path.join(fs.mkdtempSync(path.join(ROOT, 'unified-tools-')), 'tools');
  const { checkScratch } = require(path.join(runtime.e2e, 'isolation.cjs'));
  checkScratch(target);
  checkScratch(target + '.partial');
  const result = { ...runtime, tools: copyTools(runtime.tools, target) };
  if (!dir) cached = result;
  return result;
}
module.exports = { privateRuntime, copyTools };
