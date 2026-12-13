'use strict';
const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const {unpack,verify}=require('../../../tools/check-matched.cjs');

test('independent offline report audit rejects a swapped token count and damaged raw evidence',()=>{
  const dir=unpack('quick');
  assert.equal(verify(dir).count,8);
  const file=dir+'/report.md', report=fs.readFileSync(file,'utf8');
  fs.writeFileSync(file,report.replace('| 1050 |','| 9999 |'));
  assert.throws(()=>verify(dir));
  fs.writeFileSync(file,report);
  fs.appendFileSync(dir+'/matched-simulation/median-1-1-codex-ordinary-base.raw.json',' ');
  assert.throws(()=>verify(dir),/Bad hash/);
});
