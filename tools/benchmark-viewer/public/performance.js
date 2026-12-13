'use strict';
let client='codex',workload='',phase='';
function eligible(item){
  return item.values.every(v=>Number.isFinite(v?.value)&&!v.incomplete);
}
function pairedMeans(items){
  const matched=items.filter(eligible);
  const groups=Map.groupBy(matched,item=>item.s.r.work);
  const average=values=>values.reduce((a,b)=>a+b,0)/values.length;
  const means=groups.size?[0,1].map(i=>average([...groups.values()].map(group=>
    average(group.map(item=>item.values[i].value))))):[];
  return {means,pairs:matched.length,workloads:groups.size};
}
if(typeof module!=='undefined')module.exports={pairedMeans};
function performanceView(){
  main.replaceChildren();
  const all=(view.samples||[]).map(s=>{
    const r=view.rows[s.dev.order-1];
    return {...s,r,pair:view.pairs.find(p=>p.a===r.id)};
  });
  if(!all.length){main.append(note('Waiting for both builds to finish the same case.'));return}
  const clients=[...new Set(all.map(s=>s.r.provider))];
  if(!clients.includes(client))client=clients[0];
  const model=all.filter(s=>s.r.provider===client);
  const works=new Map(model.map(s=>[s.r.work,work(s.r).replaceAll('_',' ')]));
  if(!works.has(workload))workload='';
  const parallel=view.rows.some(r=>r.round);
  if(!parallel)phase='';
  const selected=model.filter(s=>(!workload||s.r.work===workload)&&(!phase||phase===(s.r.round?'parallel':'serial')));
  const choices=div('tools',
    parallel?select('Execution',[['','Both phases'],['serial','Serial'],['parallel','Parallel']],phase,v=>{phase=v;performanceView()}):null,
    select('Performance model',clients.map(c=>[c,c==='codex'?'Codex':'Claude']),client,v=>{client=v;performanceView()}),
    select('Performance workload',[['','All workloads'],...works],workload,v=>{workload=v;performanceView()}));
  const comparable=selected.filter(s=>s.delta!=null);
  const diff=s=>s.candidate.accepted-s.dev.accepted;
  const outcomes=selected.filter(s=>Number.isFinite(s.dev.accepted)&&Number.isFinite(s.candidate.accepted));
  const tally=fn=>outcomes.filter(fn).length;
  const count=(n,label)=>div('',el('strong','',n),label);
  main.append(div('heading',div('',title(selected.length+' matched pair'+(selected.length===1?'':'s')),
    note(model[0].r.model+' · '+model[0].r.effort+' effort · Valid finished pairs only'+(view.closed?' · '+view.progress.finished+' of '+view.progress.scheduled+' cases recorded':''))),choices),
    div('summary',count(tally(s=>diff(s)>0),'Candidate accepted more'),
      count(tally(s=>diff(s)===0),'Same accepted count'),count(tally(s=>diff(s)<0),'Deployed accepted more'),
      count(comparable.length+' / '+selected.length,'Comparable token use')),
    div('key',el('strong','dev','Deployed'),el('strong','candidate','Candidate'),
      note('Each workload has equal weight. Only pairs scored on both sides contribute. Expand a chart to inspect individual cases.')));
  if(parallel)main.append(note('Parallel rounds run one case per model with automatic memory disabled. Filter by phase to compare elapsed times. Earlier cases ran one at a time.'));
  if(!selected.length){main.append(note('No finished pair for this selection.'));return}
  const pairTitle=s=>works.get(s.r.work)+' · '+s.r.checkpoint+'/'+s.r.repeat+(s.r.round?' · round '+s.r.round:'');
  const coverage=[];
  const chart=(label,description,tab,values,limit)=>{
    const panel=div('panel metric',title(label),note(description));
    const items=selected.map(s=>({s,values:[values(s.dev),values(s.candidate)]}))
      .filter(item=>item.values.some(Boolean));
    const {means,pairs,workloads}=pairedMeans(items);
    coverage.push({label,items});
    panel.append(div('coverage',workloads+' workload'+(workloads===1?'':'s')+' · '+pairs+' of '+selected.length+' pairs included'));
    if(!items.length){panel.append(div('empty','No eligible measurements in this selection.'));return panel}
    function plot(values,max,summary){
      const bars=div(summary?'bars mean':'bars');
      for(const [i,v] of values.entries()){
        const bar=div(i?'candidate':'dev');
        bar.style.width=Math.min(100,100*(v?.value||0)/max)+'%';
        const name=i?'Candidate':'Deployed';
        const line=div('barline',summary?el('span','',name):null,div('rail',bar),el('span','',v?.label??'—'));
        line.setAttribute('aria-label',name+' '+(v?.label??'Unavailable'));
        bars.append(line);
      }
      return bars;
    }
    const display=v=>limit===1?fmt(Math.round(v*1000)/10)+'%':limit===5?fmt(Math.round(v*100)/100)+' / 5':fmt(Math.round(v));
    if(pairs)panel.append(plot(means.map(value=>({value,label:display(value)})),limit||Math.max(1,...means),true));
    else panel.append(div('empty','No matched score. Individual observations are shown below.'));
    const max=limit||Math.max(1,...items.flatMap(item=>item.values.map(v=>v?.value||0)));
    panel.append(fold('Individual cases · '+items.length,...items.map(({s,values})=>
      div('measure',button(pairTitle(s),()=>openPair(s.pair,view.campaign,view.snapshot,tab),'link'),plot(values,max,false)))));
    return panel;
  };
  const fraction=(a,b)=>r=>Number.isFinite(r[a])&&r[b]>0?{value:r[a]/r[b],label:ratio(r[a],r[b])}:null;
  const mixed=new Set(selected.map(s=>!!s.r.round)).size>1;
  const number=k=>r=>Number.isFinite(r[k])?{value:r[k],incomplete:(k==='tokens'&&r.complete!==true)||(k==='duration'&&mixed),
    label:(r.complete===false&&k==='tokens'?'≥ ':'')+fmt(Math.round(r[k]))}:null;
  const grid=(...panels)=>main.append(div('charts',panels));
  grid(chart('Accepted jobs','Accepted out of requested jobs. A tie can include zero on both sides.','Decision',fraction('accepted','requested'),1),
    chart('Handover clarity','Reader rating from 1 to 5. Missing ratings stay out of the average.','Language & audit',
      r=>r.rating>=1&&r.rating<=5?{value:r.rating,label:r.rating+' / 5'}:null,5),
    chart('Research traceability','Reproduced, committed and cited results out of all requested jobs.','Language & audit',fraction('traced','requested'),1),
    chart('Tokens per accepted job','All roles. Only equal delivery with complete meters and an allowed token comparison.','Usage',number('perAccepted')),
    chart('Seeded defects caught','Credit for finding known faults. Tests that reject correct code can lose credit.','Decision',fraction('caught','defects'),1),
    chart('Checks passed','Hidden or official checks within each workload. A pass alone may miss other requirements.','Decision',fraction('checks','possible'),1),
    chart('Coordination','Passed controls out of scheduled controls. Includes unexercised steps in the denominator.','Decision',fraction('passed','controls'),1),
    chart('Source lines','SlopCode line counts. Check delivery before interpreting smaller implementations.','Code & tests',number('lines')),
    chart('Duplicated lines','SlopCode clone counts. Zero means no duplicated lines detected.','Code & tests',number('duplicates')));
  main.append(title('Writing and evidence'),note('Sentence length and flagged phrases describe the reader’s text. Only the reader rating above judges handover clarity.'));
  const writing=selected.filter(s=>s.dev.words||s.candidate.words||s.dev.rating||s.candidate.rating||s.dev.reviewReady!=null||s.candidate.reviewReady!=null);
  const both=(s,k)=>[s.dev,s.candidate].map(r=>fmt(r[k])).join(' → ');
  if(writing.length)main.append(table(['Deployed → candidate','Reader words','Words / sentence','Prose flags','Citations resolve','Reader verified','Review ready','Traced / submitted'],
    writing.map(s=>[button(pairTitle(s),()=>openPair(s.pair,view.campaign,view.snapshot,s.r.work==='replication'?'Timeline':'Language & audit'),'link'),
      ...['words','sentence','flags','citations','reader','reviewReady'].map(k=>both(s,k)),
      [s.dev,s.candidate].map(r=>ratio(r.traced,r.submitted)).join(' → ')])));
  else main.append(note('No published writing or handover samples for this selection.'));
  main.append(title('Resources used'),note('Raw observations include failed work. ≥ marks incomplete token counts. Lower use on incomplete work earns no savings.'));
  grid(chart('Total tokens per case','Complete meters only in the average. Includes failed work. Expand for partial counts.','Usage',number('tokens')),
    chart('Elapsed seconds','Recorded case time can include waiting and grading.','Usage',number('duration')));
  main.append(fold('Token breakdown by case',table(['Case','Build','Uncached input','Cache reads','Cache writes','Output','Total','Compare usage'],
    selected.flatMap(s=>[s.dev,s.candidate].map((r,i)=>[button('#'+r.order+' '+pairTitle(s),()=>openPair(s.pair,view.campaign,view.snapshot,'Usage'),'link'),
      i?'Candidate':'Deployed',...['input','cacheRead','cacheCreation','output','tokens'].map(k=>(r.complete===false?'≥ ':'')+fmt(r[k])),s.delta==null?'Withheld':'Eligible'])))),
    note('Counts describe this selection only. Each chart uses its own scale from zero. Missing fields stay unavailable. Historical campaigns remain in History.'));
  main.append(title('Coverage by workload'),
    note('Each cell counts pairs included in the average out of finished pairs. A dash means neither build has an eligible observation. A zero means a measurement was one-sided or incomplete.'),
    table(['Workload',...coverage.map(c=>c.label)],[...Map.groupBy(selected,s=>s.r.work)].map(([key,group])=>
      [works.get(key),...coverage.map(c=>{
        const rows=c.items.filter(item=>item.s.r.work===key);
        return rows.length?ratio(rows.filter(eligible).length,group.length):'—';
      })])),
    note('For each model, average the listed pairs within each workload first, then average those workloads equally. Each pair uses its own denominator. Averages describe this sample and do not change the benchmark verdict.'));
}
