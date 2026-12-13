'use strict';
const labels={ordinary75:'Three repairs',replication:'Two sites',interactive:'Steering',maintenance:'Maintenance',median:'Median'};
const work=r=>labels[r.work]||r.work;
const arm=r=>r.arm==='candidate'?'Candidate':r.arm==='stock'?'Stock':'Deployed';
const row=id=>id&&view.rows.find(r=>r.id===id);
function examples(v){
  const cards=div('examples');
  function show(item,tabs,measures){
    if(!item)return;
    const {dev:a,candidate:b}=item;
    const r=v.rows.find(r=>r.order===a.order);
    const pair=v.pairs.find(p=>p.a===r.id);
    const metrics=Object.fromEntries(measures.map(([label,k])=>[label,fmt(a[k])+' → '+fmt(b[k])]));
    const links=tabs.map(tab=>button(tab+' ↗',()=>openPair(pair,v.campaign,v.snapshot,tab),'link'));
    cards.append(div('panel',div('eyebrow',r.provider+' · #'+a.order+' / #'+b.order),
      title(work(r).replaceAll('_',' ')),facts(metrics),div('tools',links)));
  }
  const data=v.samples||[];
  show(data.find(s=>s.dev.words&&s.candidate.words&&s.dev.citations!=null),['Language & audit'],
    [['Reader words','words'],['Words per sentence','sentence'],['Citations resolve','citations'],['Defects caught','caught']]);
  const code=data.find(s=>s.delta!=null&&s.dev.lines&&s.candidate.lines);
  show(code,['Code & tests','Usage'],[['Lines','lines'],['Duplicated','duplicates'],['Checks passed','checks'],['Total tokens','tokens']]);
  show(data.find(s=>v.rows[s.dev.order-1].work==='research'&&s.dev.accepted>s.candidate.accepted),['Decision'],
    [['Jobs requested','requested'],['Accepted jobs','accepted'],['Controls passed','passed'],['Meter complete','complete']]);
  show(data.find(s=>s.dev.reviewReady!==s.candidate.reviewReady&&s.dev.passed===s.dev.controls&&s.candidate.passed===s.candidate.controls),['Timeline'],
    [['Controls passed','passed'],['Review ready','reviewReady'],['Left unclaimed','reviewUnclaimed'],['Accepted jobs','accepted']]);
  if(cards.childElementCount)main.append(title('Recorded examples · deployed → candidate'),cards,
    note('Open a pair to see the evidence. Shorter text and fewer lines alone cannot establish quality. Usage examples require a comparison allowed by the scorer.'));
}
function monitor(){
  const v=view,p=v.progress,active=v.rows.filter(r=>r.status==='running');
  const names=active.map(r=>'#'+r.order+' · '+r.provider+' / '+work(r)+' / '+arm(r)+' · started '+date(r.start));
  const strip=div('strip',v.rows.map(r=>{
    const item=el('span','slot '+(r.status==='graded'?'done':r.status==='running'?'now':r.finished||r.status==='interrupted'?'other':''));
    item.title='#'+r.order+' '+r.status;
    return item;
  }));
  strip.setAttribute('aria-hidden','true');
  const clock=div('panel',div('eyebrow','Schedule · UTC'),title('Time at scheduled limits'),
    facts({'Remaining allowance':duration(v.remaining),'New groups target':date(v.clock.targetAt),'Hard stop':date(v.clock.deadline),
      'Latest recorded event':date(v.last),'Change observed':date(lastChange),'Campaign lock':v.lock}),
    note('Includes full running allowance and scheduled overhead. Deadlines include downtime.'));
  main.append(div('overview',div('panel',div('eyebrow','Published progress'),div('big',fmt(p.finished),el('span','',' / '+p.scheduled+' finished')),strip,
    div('counts',...['graded','running','unattempted','blocked','interrupted','missing'].map(k=>div('',el('strong','',p[k]),k))),
    note('One segment per scheduled case. Graded cases count as finished. Interruptions can overlap either count.'),
    div('live',v.waiting?'Awaiting first checkpoint':active.length?'Running at checkpoint · '+names.join(' · '):'No running case at checkpoint',
      note(active.some(r=>r.start&&Date.now()>Date.parse(r.start)+r.seconds*1000)?'Past scheduled allowance. Check the runner.':'No newer checkpoint. Progress changes only on publication.'))),clock));
  main.querySelector('.live p').id='allowance';
  if(v.restricted){
    main.append(restriction(),title('Case log'),table(['Case','Publication','Start · UTC','Allowance'],v.rows.filter(r=>r.status!=='unattempted').reverse().map(r=>['#'+r.order,badge(r.status),date(r.start),duration(r.seconds)])));
    return;
  }
  if(v.readOnly)examples(v);
  main.append(div('heading',title('Needs attention · '+v.attention.length),v.readOnly?null:button('Recovery guide',async()=>{
    const {text}=await api('recovery');
    dialog.replaceChildren(button('Close',()=>dialog.close()),title('docs/benchmark-recovery.md'),el('pre','',text));dialog.showModal();
  })));
  if(v.stop)main.append(note('Recorded stop · '+v.stop));
  if(v.closed)main.append(note('Closed by the owner. Unattempted cases remain unmeasured.'));
  else if(v.role==='primary'&&!v.progress.running&&p.unattempted&&v.lock==='absent')main.append(note('No lock observed with unfinished cases. Check recovery instructions before interpreting the pause.'));
  if(v.attention.length)main.append(table(['Case','Observed fact','Consequence','Evidence'],v.attention.map(a=>{
    const r=row(a.id);
    return ['#'+a.order+'  '+work(r),div('',badge(['Operational','Evidence','Delivery'][a.priority]),' ',a.fact),a.effect,
      button(r.provider+' · '+arm(r)+' ↗',()=>openPair(v.pairs.find(p=>[p.a,p.b].includes(a.id))),'link')];
  })));
  else main.append(note('No attention items in this publication.'));
  main.append(title('Recorded limits and costs · USD'),facts({'Observed':v.observedUSD,'Charged':v.spend,'Cap':v.usd,'Codex charged':v.lunaSpend,'Codex cap':v.lunaUSD,
    'Recommendation':v.recommendation}),note('Charges may include reservations. Subscription quota is unknown.'));
  const samples=['reader','worker','docs','task','prompts','events','structure','edits'];
  const coverage=[];
  for(const key of new Set(v.rows.map(r=>r.provider+' / '+arm(r)+' / '+r.mode))){
    const rows=v.rows.filter(r=>r.finished&&r.provider+' / '+arm(r)+' / '+r.mode===key);
    coverage.push([key,...samples.map(k=>{
      const applicable=rows.filter(r=>k==='events'?r.mode==='queue':k==='structure'?r.workload==='public':k==='task'?r.arm!=='stock':true);
      return applicable.length?ratio(applicable.filter(r=>r.coverage[k]).length,applicable.length):'—';
    })]);
  }
  main.append(fold('Evidence coverage · samples present / finished cases in scope',table(['Build',...samples],coverage),
    note('Inventory of published fields. Events use queue rows, structure uses public checkpoints, and native task records exclude stock. A missing sample says nothing about the quality of the work.')),
    fold('Runner and amendments',code(v.pin),describe(v.amendments)));
  if(v.overhead?.length)main.append(fold('QUICK · recorded queue minus ordinary',table(['Case','Comparable','Δ tokens','Δ seconds'],
    v.overhead.map(o=>[o.id,fmt(o.comparable),signed(o.difference?.tokens),signed(o.difference?.elapsed)]))));
}
function dots(a,b,max){
  if(a==null||b==null)return 'Withheld';
  const svg=document.createElementNS('http://www.w3.org/2000/svg','svg');
  svg.setAttribute('viewBox','0 0 128 16');svg.setAttribute('width','128');svg.setAttribute('aria-hidden','true');
  for(const [n,value] of [a,b].entries()){
    const circle=document.createElementNS(svg.namespaceURI,'circle');
    circle.setAttribute('cx',5+118*value/Math.max(1,max));circle.setAttribute('cy',n?11:5);
    circle.setAttribute('r',4);circle.setAttribute('fill',n?'#007568':'#495995');
    svg.append(circle);
  }
  return div('plot',svg,div('',fmt(a)+' → '+fmt(b)));
}
function matrix(){
  main.replaceChildren();
  const all=view.pairs;
  const options=[['changed','Changes only'],['failure','Failures'],['missing','Missing evidence'],['unexercised','Unexercised'],['regraded','Regraded']];
  const states=['newly failed','recovered','still failing','still passing','unknown'];
  const selectFilter=(k,label,count)=>{
    const b=button(label+' · '+count,()=>{filters[k]=!filters[k];matrix();Array.from(main.querySelectorAll('button')).find(x=>x.textContent===b.textContent)?.focus()},filters[k]?'primary':'');
    b.setAttribute('aria-pressed',!!filters[k]);return b;
  };
  const pairs=all.filter(p=>options.every(([k])=>!filters[k]||p[k])&&(!states.some(k=>filters[k])||filters[p.state]));
  main.append(div('heading',title(pairs.length+' of '+all.length+' pairs'),button('Clear filters',()=>{filters={};matrix()})),
    div('tools',...options.map(([k,label])=>selectFilter(k,label,all.filter(p=>p[k]).length))),
    div('tools',...states.map(k=>selectFilter(k,k,all.filter(p=>p.state===k).length))),
    note('Transitions use recorded compliance. Dots show reference → candidate on shared scales from zero. Each repeat is one observation.'));
  for(const provider of new Set(view.rows.map(r=>r.provider))){
    for(const mode of ['ordinary','queue']){
      const group=pairs.filter(p=>{const r=row(p.b)||row(p.a);return r.provider===provider&&r.mode===mode});
      if(!group.length)continue;
      const max=k=>Math.max(0,...view.rows.map(r=>r[k]||0));
      const mark=view.modes?.find(m=>m.provider===provider&&m.mode===mode);
      main.append(div('section',title(provider+'  /  '+mode),badge(mark?.decision||'Mode ungraded')),
        table(['Work · step / repeat','Reference · jobs','Candidate · jobs','Checks','Decision','Tokens · Δ','Seconds · Δ'],group.map(p=>{
          const a=row(p.a),b=row(p.b),r=b||a;
          const open=()=>openPair(p);
          const cell=x=>x?button(arm(x)+'  '+ratio(x.accepted,x.requested),open,'link'):'Missing';
          const plot=(k,key)=>p.difference?.[key]==null?div('muted',key==='tokens'?p.reason?.replaceAll('_',' '):'—'):
            div('',dots(a[k],b[k],max(k)),signed(p.difference[key]));
          return [button(work(r)+' · '+r.checkpoint+' / '+r.repeat,open,'link'),cell(a),cell(b),
            [a,b].map(x=>ratio(x?.checks,x?.possible)).join(' → '),
            div('',badge(p.decision||'Unscored'),div('muted',p.issues.join(', ')||p.state)),
            plot('tokens','tokens'),plot('duration','elapsed')];
        })));
    }
  }
}
let searchFilters={};
function searchView(){
  const f=searchFilters;
  const box=div('tools'),results=div('');
  main.append(title('Search recorded runs'),note('Local evidence only · No model calls. Results across campaigns are historical context. Pin one row to compare any two observations.'),
    fold(cat.trees.length+' setups · '+cat.campaigns.length+' campaigns · '+cat.gaps.length+' coverage gaps',
      table(['Harness tree','Recorded aliases','Finished / scheduled'],cat.trees.map(t=>[code(t.tree),t.aliases.map(short).join(', '),ratio(t.observations,t.scheduled)])),
      note(cat.gaps.join(' · ')||'Catalogue covers indexed campaigns only. Untested tags and other studies are excluded.')),box,results);
  const add=(k,label,choices)=>box.append(el('label','',label,select(label,[['','All'],...choices],f[k],v=>f[k]=v)));
  add('tree','Tree',cat.trees.map(t=>[t.tree,short(t.aliases[0])]));
  add('work','Work',Object.entries({...labels,...Object.fromEntries(view.rows.filter(r=>!labels[r.work]).map(r=>[r.work,r.work]))}));
  add('provider','Client',['codex','claude']);add('mode','Mode',['queue','ordinary']);
  add('checkpoint','Checkpoint',['1','2','3','4']);add('repeat','Repeat',['1','2','3']);
  add('preset','Preset',[['reader-short','Reader passed · jobs short'],['citations','Checks passed · citations unresolved'],['partial','Incomplete meter'],['wording','Wording changed · same accepted count'],['restart','Restart · unresolved controls'],['unmatched','Missing counterpart']]);
  box.append(select('Measure',['accepted','requested','tokens','checks','caught','falseFailures','readerClarity','duration'],f.field,v=>f.field=v),
    select('Operator',[['eq','='],['lt','<'],['gt','>']],f.op,v=>f.op=v));
  for(const [k,label] of [['value','Numeric value'],['text','Literal excerpt']]){
    const input=el('input');input.placeholder=label;input.setAttribute('aria-label',label);input.value=f[k]||'';
    input.oninput=()=>f[k]=input.value;input.onkeydown=e=>{if(e.key==='Enter')run().catch(report)};
    box.append(input);
  }
  let generation=0;
  async function run(offset=0){
    const seq=++generation;
    const opts=Object.fromEntries(Object.entries(f).filter(([,v])=>v));
    const q=await api('query?versions=all&limit=40&offset='+offset+'&'+new URLSearchParams(opts));
    if(seq!==generation)return;
    const cli='node tools/benchmark-viewer/query.cjs '+(demo?'--examples ':'')+'--versions all '+Object.entries(opts).filter(([k])=>k!=='text').map(([k,v])=>'--'+k+' '+v).join(' ')+' --json';
    const controls=div('tools',title(q.total+(q.total===1?' observation':' observations')),note(q.excluded.filter(x=>x.reason==='missing_input').length+' missing inputs'),
      view.readOnly?null:button('Copy CLI',async()=>{await navigator.clipboard.writeText(cli);$('#message').textContent='Copied filters without excerpt text.'}));
    if(offset)controls.append(button('Previous',()=>run(offset-40)));
    if(q.total>offset+40)controls.append(button('Next',()=>run(offset+40)));
    results.replaceChildren(controls,div('live',pin?'Pinned · '+pin.row.campaign+' / '+arm(pin.row)+' / #'+pin.row.order:'Pin a baseline or open a recorded pair.',
      pin?button('Unpin',()=>{pin=null;return run(offset)}):null),
      table(['Build','Campaign','Work','Accepted','Reader','Context','Inspect'],q.matches.map(m=>{
        const r=m.row,item={...m,hash:q.snapshots[r.campaign]};
        return [button((pin?.row.id===r.id&&pin.row.campaign===r.campaign?'Pinned ':'Pin ')+arm(r)+' '+short(r.build.commit),()=>{pin=item;return run(offset)},'link'),
          div('',r.campaign,div('muted',short(r.runner)+' · '+m.review)),div('',work(r)+' '+r.checkpoint+' / '+r.repeat,div('muted',r.provider+' · '+r.mode+' · '+r.status)),
          ratio(r.accepted,r.requested),badge(r.controls.reader||'Unavailable'),m.context,
          button(pin?'Compare':'Open pair',()=>pin?openEvidence([pin,item],null):openPair(m.pair,r.campaign,item.hash),'link')];
      })),el('details','',el('summary','','Exclusions · '+q.excluded.length),table(['Campaign','Case','Reason'],q.excluded.map(x=>[x.campaign,x.id,x.reason]))));
  }
  box.append(button('Search',()=>run(),'primary'),button('Clear',()=>{searchFilters={};pin=null;navigate('History')}));
  run().catch(report);
}
