'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path');
const {spawnSync}=require('node:child_process');
const {create}=require('../serve.cjs');
const {fixture}=require('./fixture.cjs');
const {sha,file}=require('../catalog.cjs');
async function start(base){
  const {server,token}=create({base});
  await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
  const url='http://127.0.0.1:'+server.address().port;
  const get=(route,h={})=>fetch(url+'/api/v1/'+route,{headers:{Authorization:'Bearer '+token,...h}});
  return {url,get,close:()=>new Promise(resolve=>server.close(resolve))};
}
const route='campaigns/primary/snapshot';
const cli=(...args)=>spawnSync(process.execPath,[path.resolve(__dirname,'../query.cjs'),'--json','--examples',...args],{windowsHide:true,encoding:'utf8'});
test('server requires credential, origin, generation and fixed paths',async t=>{
  const {base,card,source,write}=fixture();
  card.rows[0].reader.answer='<script>alert(1)</script> C:\\Users\\someone\\private';
  card.rows[0].repo='secret-folder';card.rows[0].roles={worker:{session:'never-send'}};
  write(source,card);
  const {get,close,url}=await start(base);t.after(close);
  assert.equal((await fetch(url+'/api/v1/'+route)).status,401);
  assert.equal((await get(route,{Origin:'https://example.org'})).status,403);
  assert.equal((await get('campaigns/../secrets')).status,409);
  const res=await get(route);
  assert.match(res.headers.get('content-security-policy'),/frame-ancestors 'none'/);
  const body=await res.json();
  assert.equal((await get(route,{'If-None-Match':res.headers.get('etag')})).status,304);
  const id=body.rows[0].id;
  const details='campaigns/primary/cases/'+id+'?snapshot=';
  assert.equal((await get(details+'old')).status,409);
  const data=await (await get(details+body.snapshot)).text();
  assert.doesNotMatch(data,/never-send|secret-folder|someone|sessionId/);
  assert.match(data,/<script>/);
  assert.equal((await get('query?sql=1')).status,409);
  write('kept-data/matched-other/.running','?');
  assert.equal((await get(details+body.snapshot)).status,409);
  assert.equal((await (await get(route)).json()).rows[0].id,undefined);
  assert.equal((await get('recovery')).status,409);
});
test('CLI and API agree on history, reasons, exclusions, IDs and denominators',async t=>{
  const {get,close}=await start(fixture().base);t.after(close);
  const q=new URLSearchParams({versions:'all',work:'replication',provider:'codex',checkpoint:'1',repeat:'1',preset:'reader-short'});
  const api=await (await get('query?'+q)).json();
  const result=cli(...Array.from(q).flatMap(([k,v])=>['--'+k,v]));
  assert.equal(result.status,0);
  assert.deepEqual(JSON.parse(result.stdout),{...api,execution:'simulated'});
  assert.equal(api.total,1);
  assert.equal(cli('--case','absent').status,1);
  assert.equal(cli('--campaign','unknown').status,2);
});
test('reject junction escapes',()=>{
  const {base}=fixture();
  fs.symlinkSync(path.join(base,'docs'),path.join(base,'escape'),'junction');
  assert.throws(()=>file(base,'escape/benchmark-results.json'),/Linked/);
});
test('identical publication with observer off, on and restarted',async t=>{
  const {base,source,card,write}=fixture();
  const before=fs.readdirSync(base,{recursive:true}).sort();
  const expected=[];
  for(const mode of ['off','on','restart']){
    const times=[];
    for(let i=0;i<3;i++){
      let observer=mode==='off'?null:await start(base);
      const startTime=performance.now();
      for(const status of ['unattempted','running','graded']){
        card.rows[11].status=status;
        write(source+'.tmp',card);
        fs.renameSync(path.join(base,source+'.tmp'),path.join(base,source));
        if(observer){
          const view=await (await observer.get(route)).json();
          assert.equal(view.rows[11].status,status);
          if(mode==='restart'){await observer.close();observer=await start(base)}
        }
        const digest=sha(fs.readFileSync(path.join(base,source)));
        if(!i&&mode==='off')expected.push(digest);
        else assert.equal(digest,expected[['unattempted','running','graded'].indexOf(status)]);
      }
      times.push(Math.round(performance.now()-startTime));
      if(observer)await observer.close();
    }
    t.diagnostic(mode+' elapsed ms '+times.join(', '));
    assert.deepEqual(fs.readdirSync(base,{recursive:true}).sort(),before);
  }
});
