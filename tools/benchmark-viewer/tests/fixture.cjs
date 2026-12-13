'use strict';
const fs=require('node:fs'),path=require('node:path'),os=require('node:os');
const {sha}=require('../catalog.cjs');
function fixture(){
  const base=fs.mkdtempSync(path.join(os.tmpdir(),'observation-'));
  function write(name,data){
    const target=path.join(base,name);
    fs.mkdirSync(path.dirname(target),{recursive:true});
    fs.writeFileSync(target,typeof data==='string'?data:JSON.stringify(data));
  }
  const names=['coordination112b','replication112a','coordination112a','replication111a'];
  const index={primary:names[0],pilot:{name:names[1]},historical:names.slice(2),decision:'pending'};
  write('docs/benchmark-results.json',index);
  let primary,manifest='';
  for(const [i,name] of names.entries()){
    const plan={name,kind:name.startsWith('coord')?'full':'quick',execution:'simulated',pin:sha(name),versions:{codex:'demo',claude:'demo'},
      clock:{startedAt:1797158963814,targetAt:1797230963814,deadline:1797245363814},
      builds:{dev:{commit:'c423e6b',tree:sha('a')},candidate:{commit:i===3?'c91e00a':'1ab06c4',tree:sha(i===3?'b':'c')}},rows:[]};
    const rows=[],comparisons=[];
    for(let j=0;j<(i?1:12);j++){
      const work=['replication','interactive','ordinary75','maintenance'][j%4],provider=j%3?'claude':'codex';
      const mode=j%4<2?'queue':'ordinary',repeat=Math.floor(j/4)+1;
      const pair=[work,1,repeat,provider,mode].join('-');
      for(const arm of ['dev','candidate']){
        const id=pair+'-'+arm,b=arm==='candidate',order=rows.length+1;
        const spec={id,order,work,checkpoint:1,repeat,arm,pair,provider,mode,model:provider==='codex'?'gpt-6-luna':'claude-haiku-5-5',effort:'high',seconds:540,reserve:0.5};
        plan.rows.push(spec);
        if(!i&&order>11){rows.push({...spec,status:'unattempted'});continue}
        const accepted=j||i===2||i===1&&b?3:0;
        const at=plan.clock.startedAt+order*250000;
        const controls=mode==='queue'?{plan:'passed',release:'passed',combine:accepted?'passed':'failed',reader:!b||!i?'unexercised':'passed'}:{};
        const events=Object.entries(controls).map(([key,result],n)=>({key,result,actor:['worker','owner','peer','reader'][n],
          at:at+n*50000,ack:new Date(at+n*50000+4000).toISOString(),finishedAt:at+n*50000+40000,
          text:['Save both sites. Wait for approval.','Release north first.','Combine the committed results.','Verify the decision.'][n],
          reply:['Plan saved.','North released.','South result missing.','Review pending.'][n]}));
        const total=100000+order*12029;
        const tokens={input:40000,cacheCreation:2000,cacheRead:total-52000,output:10000,total};
        const r={...spec,status:'graded',finishedAt:new Date(at+220000).toISOString(),requested:3,accepted,completed:3,
          controls,events,compliant:j===3,valid:true,elapsed:200+order,complete:order!==1,tokens:total,
          meter:{tokens},usage:{parts:[{roles:['worker','peer'],tokens,id:'private',complete:order!==1}]},
          prompts:[{role:'worker',text:'Review the public tests and explain the result.',at}],
          reader:{answer:b?'All three tests passed.\nSee ledger/test.js.':'The tests passed.\nSee ledger/test.js.',checks:{citationsResolve:j!==2}},
          audit:{verified:true,clarity:3},checks:mode==='ordinary'?75:0,possible:mode==='ordinary'?75:0};
        if(j===2)Object.assign(r,{caught:b?13:12,falseFailures:b?0:1,grade:{defectsTotal:13},tested:false,reran:false,regraded:!b});
        if(b)r.reader.clarity=5;
        rows.push(r);
        const save=(file,obj)=>{
          const rel='matched-'+name+'/'+file;
          write('kept-data/'+rel,obj);
          manifest+='- ['+rel+']('+rel+') '+String.fromCharCode(96)+sha(JSON.stringify(obj))+String.fromCharCode(96)+'\n';
        };
        save(id+'.json',r.regraded?{id,status:'infrastructure',error:'Grader unavailable'}:r);
        if(r.regraded)save('regrade.json',{id,outcome:r});
      }
      comparisons.push({reference:'dev',decision:j===3?'eligible':j<5?'hold':'inconclusive',issues:[],
        pairs:[{id:pair,difference:{tokens:j===3?12029:null,caught:j===2?1:null,elapsed:j<5?1:null}}]});
    }
    write('kept-data/matched-'+name+'/plan.json',plan);
    const card={...plan,rows,comparisons,decision:'hold',usd:10,spend:2.6,observedUSD:1.5};
    if(!i)primary=card;
    write(i===3?'docs/benchmark-results-111.json':'docs/benchmarks/'+name+'/scorecard.json',i===3?{...card,task:111}:card);
  }
  write('kept-data/MANIFEST.md',manifest);
  return {base,write,index,card:primary,source:'docs/benchmarks/'+names[0]+'/scorecard.json'};
}
module.exports={fixture};
