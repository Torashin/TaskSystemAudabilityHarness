'use strict';
const {execFileSync}=require('node:child_process');
const {root,catalog,json,bytes}=require('../benchmark-viewer/catalog.cjs');
function git(...args){
  return execFileSync('git',['-C',root,...args],{windowsHide:true,encoding:'utf8',stdio:['ignore','pipe','pipe'],timeout:10000}).trim();
}
function inventory(){
  const builds=[],excluded=[];
  function add(label,commit,tree){
    try{
      if(!/^[a-f0-9]{40}$/.test(commit)||git('rev-parse',commit+':harness')!==tree||git('cat-file','-t',tree+':tools/install.cjs')!=='blob')throw Error();
      const existing=builds.find(b=>b.tree===tree);
      if(existing)existing.aliases.push(label+' '+commit.slice(0,8));
      else builds.push({tree,commit,aliases:[label+' '+commit.slice(0,8)]});
    }catch{excluded.push(label+' · missing tree or installer')}
  }
  for(const [label,ref] of [['main','main'],['deployed','dev'],['candidate','candidate']]){
    try{add(label,git('rev-parse',ref),git('rev-parse',ref+':harness'))}catch{excluded.push(label+' · unavailable')}
  }
  for(const c of catalog().campaigns){
    try{
      const plan=json(bytes(root,c.dir+'/plan.json'));
      for(const [arm,v] of Object.entries(plan.builds))if(v.tree)add(c.name+' '+arm,v.commit,v.tree);
    }catch{excluded.push(c.name+' · missing plan')}
  }
  builds.push({tree:'stock',commit:null,aliases:['Stock · no harness commands']});
  return {builds,excluded};
}
module.exports={inventory};
