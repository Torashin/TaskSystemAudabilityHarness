'use strict';
const fs = require('node:fs');
const path = require('node:path');
const assert = require('node:assert/strict');
const { randomUUID, createHash } = require('node:crypto');
const { checkout, digest, json } = require('../drivers/materials.cjs');

function atomic(file, text) {
  const temp = file+'.'+randomUUID()+'.tmp';
  fs.writeFileSync(temp,text,{flag:'wx',flush:true});
  fs.renameSync(temp,file);
}

function store(command, name, root=path.join(checkout,'kept-data')) {
  assert(/^[a-z0-9-]{1,40}$/.test(name), 'Use a short lowercase campaign name');
  const dir = path.join(root,'matched-'+name);
  if (command) fs.mkdirSync(dir,{recursive:true});
  const manifest = path.join(root,'MANIFEST.md');
  const file = n => path.join(dir,n);
  const ref = n => path.basename(dir)+'/'+n;
  const prefix = '- ['+ref('');
  const lines = () => fs.existsSync(manifest) ? fs.readFileSync(manifest,'utf8').split(/\r?\n/).filter(line=>line.startsWith(prefix)) : [];
  function hashes() {
    const recorded = new Map();
    for (const line of lines()) {
      const n=line.slice(prefix.length).split(']')[0];
      const hash=line.split(String.fromCharCode(96))[1];
      if (!/^[0-9a-f]{64}$/.test(hash)) continue;
      assert(/^[a-zA-Z0-9_.-]+$/.test(n) && line.includes(']('+ref(n)+') '),'Invalid manifest entry');
      assert(!recorded.has(n) || recorded.get(n)===hash,'Conflicting evidence hashes: '+n);
      recorded.set(n,hash);
    }
    return recorded;
  }
  function check(n, recorded=hashes()) {
    assert(recorded.has(n) && digest(file(n))===recorded.get(n),'Evidence hash mismatch: '+n);
  }
  // A sealed draft survives interruption on either side of the manifest append.
  function publish(n, draft, hash, recorded=hashes()) {
    assert(!fs.existsSync(file(n)), 'Already retained: '+n);
    assert.equal(digest(draft),hash,'Draft hash mismatch: '+n);
    if (recorded.has(n)) assert.equal(recorded.get(n),hash,'Conflicting retained evidence');
    else {
      const entry='- ['+ref(n)+']('+ref(n)+') '+String.fromCharCode(96)+hash+String.fromCharCode(96);
      fs.appendFileSync(manifest,'\n'+entry+' | '+command+' | matched resume and scorecard\n',{flush:true});
    }
    fs.renameSync(draft,file(n));
  }
  function save(n,value) {
    const bytes=JSON.stringify(value)+'\n';
    const hash=createHash('sha256').update(bytes).digest('hex');
    const draft=file(n+'.part-'+hash+'-'+randomUUID());
    assert(!fs.existsSync(file(n)),'Already retained: '+n);
    fs.writeFileSync(draft,bytes,{flag:'wx',flush:true});
    publish(n,draft,hash);
  }
  function archive(n,write) {
    const temp=file(n+'.writing-'+randomUUID());
    write(temp);
    const fd=fs.openSync(temp,'r+');
    try { fs.fsyncSync(fd); } finally { fs.closeSync(fd); }
    const hash=digest(temp), draft=file(n+'.part-'+hash);
    fs.renameSync(temp,draft);
    publish(n,draft,hash);
  }
  function recover() {
    for (const entry of fs.readdirSync(dir)) {
      const match=/^([\w.-]+)\.part-([a-f0-9]{64})(?:-[a-f0-9-]{36})?$/.exec(entry);
      if (!match) continue;
      const [,n,hash]=match;
      if (fs.existsSync(file(n))) continue;
      if (digest(file(entry))===hash) publish(n,file(entry),hash);
    }
  }
  function inventory() {
    const recorded=hashes();
    for (const n of recorded.keys()) {
      assert(fs.existsSync(file(n)),'Missing retained evidence: '+n);
      check(n,recorded);
    }
    for (const n of fs.readdirSync(dir)) {
      if (/^[^.].*\.(json|tar)$/.test(n)) assert(recorded.has(n),'Unindexed evidence: '+n);
    }
  }
  const read = n => { check(n); return json(file(n)); };
  const reports=path.join(root===path.join(checkout,'kept-data') ? path.join(checkout,'docs/benchmarks') : root,name);
  return { name,dir,save,read,file,archive,check,inventory,recover,reports };
}

function owner(storage) {
  const lock=storage.file('.running');
  if (!fs.existsSync(lock)) return null;
  let data;
  try { data=json(lock); } catch { throw Error('Unreadable campaign lock. Inspect before resuming.'); }
  assert(Number.isSafeInteger(data.pid) && data.pid>0 && Number.isSafeInteger(data.time),'Invalid campaign lock');
  try { process.kill(data.pid,0); return {...data,alive:true}; }
  catch (error) {
    if (error.code!=='ESRCH') throw error;
    return {...data,alive:false};
  }
}

function acquire(storage) {
  const lock=storage.file('.running'), prior=owner(storage);
  if (prior) {
    assert(!prior.alive,'Active campaign lock held by PID '+prior.pid);
    const stale=lock+'.ended-'+prior.pid+'-'+prior.time;
    // Only one contender may retire this particular owner.
    fs.linkSync(lock,stale);
    assert.deepEqual(owner(storage),prior,'Campaign lock changed');
    fs.unlinkSync(lock);
  }
  const draft=lock+'.'+randomUUID();
  fs.writeFileSync(draft,JSON.stringify({pid:process.pid,time:Date.now()}),{flag:'wx',flush:true});
  fs.linkSync(draft,lock);
  fs.unlinkSync(draft);
  return ()=>fs.unlinkSync(lock);
}

module.exports={atomic,store,owner,acquire};
