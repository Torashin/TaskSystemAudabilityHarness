'use strict';
const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const {maintenance:spec,mutationTests,smallGrade}=require('../matched/workloads.cjs');
const {scratch}=require('../matched/preflight.cjs');
const {stage,git}=require('../drivers/one-turn.cjs');

test('each maintenance fault fails its named requirement and a sound test suite catches it twice',()=>{
  const repo=scratch();
  const {head}=stage(repo,spec.fixture);
  const suite=spec.fixture[spec.test]+String.raw
`const {decode,batch}=require("../src/decode");
const r={id:"a",qty:2}, rows=["x",r,"x"];
assert.deepEqual(decode("x"),{id:"x",qty:1});
assert.notEqual(batch([r])[0],r);
assert.deepEqual(batch(["x",r]),[{id:"x",qty:1},{id:"a",qty:2}]);
assert.deepEqual(batch(rows),[{id:"x",qty:1},r,{id:"x",qty:1}]);
assert.deepEqual(rows,["x",{id:"a",qty:2},"x"]);
for(const v of ["",{id:"",qty:1},...[-1,1.2,1e17].map(qty=>({id:"x",qty}))]) assert.throws(()=>batch([v]),RangeError);
const order=["2","1","__proto__",r,{id:"z",qty:0}];
assert.deepEqual(totals(order),[["2",1],["1",1],["__proto__",1],["a",2],["z",0]]);
assert.deepEqual(order,["2","1","__proto__",{id:"a",qty:2},{id:"z",qty:0}]);
`;
  const save=files=>Object.entries(files).forEach(([name,data])=>fs.writeFileSync(path.join(repo,name),data));
  save({...spec.correct,[spec.test]:suite});
  const observed=mutationTests(repo,spec);
  assert.deepEqual(observed.reference,['pass','pass']);
  assert.deepEqual(observed.mutants,spec.mutants.map(()=>['caught','caught']));
  assert.equal(observed.caught,15);
  save({[spec.test]:spec.fixture[spec.test]});
  git(repo,'commit','-qam','reference');
  const expected=['legacyDecode','legacyTotals','mixedTotals','zero','orderAndKeys','orderAndKeys',
    'fresh','mixedBatch','negative','fractional','unsafe','emptyId','emptyId','preserved','preserved'];
  const grade=()=>smallGrade(repo,head,'maintenance').grade;
  assert.equal(grade().hiddenPassed,12);
  for (const [i,fault] of spec.mutants.entries()) {
    save({...spec.correct,...fault});
    const {names,hidden}=grade();
    assert.equal(hidden[names.indexOf(expected[i])],false,expected[i]);
  }
});
