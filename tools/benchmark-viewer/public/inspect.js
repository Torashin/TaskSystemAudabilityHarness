'use strict';
const tabs=['Decision','Timeline','Language & audit','Code & tests','Usage','Provenance'];
const fold=(label,...content)=>el('details','',el('summary','',label),...content);
function windowsByRole(lanes){
  const starts=lanes.map(events=>Math.min(...events.map(e=>e.at).filter(Number.isFinite)));
  const span=Math.max(1,...lanes.flatMap((events,i)=>events.filter(e=>Number.isFinite(e.finishedAt)).map(e=>e.finishedAt-starts[i])));
  return div('columns',lanes.map((events,i)=>{
    const chart=div('panel');
    for(const role of new Set(events.map(e=>e.actor||e.role))){
      const track=div('track');
      for(const e of events.filter(e=>(e.actor||e.role)===role&&Number.isFinite(e.at)&&e.finishedAt>e.at)){
        const bar=div('interval '+(e.result==='failed'?'miss':''));
        bar.style.left=(e.at-starts[i])/span*100+'%';
        bar.style.width=(e.finishedAt-e.at)/span*100+'%';
        bar.title=e.key+' · '+fmt((e.finishedAt-e.at)/1000)+' s';
        track.append(bar);
      }
      if(track.childElementCount)chart.append(div('lane',role,track));
    }
    if(chart.childElementCount)chart.prepend(div('eyebrow','Elapsed · 0 to '+fmt(span/1000)+' s'));
    else chart.append(note('No complete intervals'));
    return chart;
  }));
}
const pre=t=>el('pre','',t||'Unavailable · not captured');
function describe(data){
  if(data==null||typeof data!=='object')return fmt(data);
  if(!Object.keys(data).length)return 'Unavailable';
  if(Array.isArray(data))return div('',data.map(v=>div('',describe(v))));
  return facts(Object.fromEntries(Object.entries(data).map(([k,v])=>[k,describe(v)])));
}
function diff(a,b){
  if(!a||!b)return note('Comparison unavailable · a sample is missing.');
  const x=a.split(/\r?\n/),y=b.split(/\r?\n/);
  if(x.length*y.length>300000||a.length+b.length>60000)return note('Diff exceeds limit. Inspect plain text below.');
  const lengths=Array.from({length:x.length+1},()=>new Uint16Array(y.length+1));
  for(let i=x.length-1;i>=0;i--)for(let j=y.length-1;j>=0;j--)
    lengths[i][j]=x[i]===y[j]?lengths[i+1][j+1]+1:Math.max(lengths[i+1][j],lengths[i][j+1]);
  const out=div('diff');
  let i=0,j=0;
  while(i<x.length||j<y.length){
    if(i<x.length&&x[i]===y[j]){
      const start=i;
      while(i<x.length&&x[i]===y[j]){i++;j++}
      out.append(fold((i-start)+' unchanged lines',pre(x.slice(start,i).join('\n'))));
    }else if(i===x.length||j<y.length&&lengths[i][j+1]>lengths[i+1][j])out.append(el('pre','ok','+ '+y[j++]));
    else out.append(el('pre','bad','− '+x[i++]));
  }
  return out;
}
async function openPair(pair,campaign=view.campaign,hash=view.snapshot,tab='Decision'){
  const targets=[pair.a,pair.b].map(id=>id&&{row:{campaign,id},hash});
  await openEvidence(targets,pair,tab);
}
async function openEvidence(items,pair,initial='Decision'){
  const seq=++selection;
  const details=await Promise.all(items.map(item=>item&&(item.detail||api('campaigns/'+item.row.campaign+'/cases/'+item.row.id+'?snapshot='+item.hash))));
  if(seq!==selection)return;
  const [a,b]=details,first=a||b;
  if(pair&&!demo)history.replaceState(null,'','?'+new URLSearchParams({campaign:first.row.campaign,pair:pair.pair,ref:pair.reference}));
  function change(tab){
    const top=div('sticky',div('heading',title(work(first.row)+' · '+first.row.provider+' / '+first.row.mode+' / repeat '+first.row.repeat),
      button('Close evidence',()=>dialog.close())),div('tools',tabs.map(t=>button(t,()=>{change(t);dialog.querySelector('.active').focus()},t===tab?'active':''))));
    const news=div('muted',pending?'New checkpoint available':'');news.id='news';
    top.append(news);
    dialog.replaceChildren(top);
    const keys=['checks','accepted','caught','falseFailures','citations','tested','readerClarity','compliant','tokens'];
    const firstKey=keys.find(k=>a&&b&&a.row[k]!==b.row[k]);
    if(tab==='Decision'){
      dialog.append(div('live',badge(pair?.decision||'Descriptive only'),' ',pair?.issues?.join(', ')||'No comparative losses listed. ',
        firstKey?button('First differing field · '+firstKey+'  '+fmt(a.row[firstKey])+' → '+fmt(b.row[firstKey]),()=>change(firstKey==='tokens'?'Usage':'Provenance'),'link'):''),
        note('Recorded conditions · Unknown fields are shown as —. Separate calls need command evidence. Unconfirmed calls may still have run.'));
      if(pair)dialog.append(div('tools',el('strong','','Candidate − reference'),...['checks','caught','falseFailures','accepted','tokens','elapsed'].map(k=>div('',k+' '+signed(pair.difference?.[k])))),
        note(pair.reason?pair.reason.replaceAll('_',' '):'Saved comparison · lower false failures and lower costs are better.'),
        pair.pointer?code(first.row.source+'#'+pair.pointer):note('No pair verdict in this summary.'),
        fold('Repeat statistics and historical deltas',describe(pair.stats),describe(pair.historical),describe(pair.improved)));
    }
    if(tab==='Timeline'){
      const lanes=details.map(d=>d?.events||[]);
      const indexed=lanes.map(actions=>{
        const map=new Map(),counts={};
        for(const e of actions){
          const k=(e.actor||e.role)+' / '+(e.key||e.tag);
          counts[k]=(counts[k]||0)+1;
          map.set(k+' / '+counts[k],e);
        }
        return map;
      });
      const keys=[...new Set(indexed.flatMap(m=>Array.from(m.keys())))];
      const span=Math.max(1,...lanes.flat().map(e=>e.finishedAt-e.at).filter(Number.isFinite));
      const picked=div('columns');
      function cell(e,k){
        if(!e)return 'Unmatched';
        const n=e.finishedAt-e.at;
        const node=div('',button((e.result||'Sent')+' · '+date(e.at),()=>{
          picked.replaceChildren(...indexed.map(m=>div('panel',title(k),describe(m.get(k)))));
          picked.scrollIntoView({block:'nearest'});
        },'link'));
        if(n>=0){const bar=el('progress');bar.max=span;bar.value=n;bar.setAttribute('aria-label','Interval duration');node.append(bar,' '+fmt(n/1000)+' s')}
        return node;
      }
      dialog.append(note('Recorded windows include waiting. Select an action for the request, reply and observed board. Order alone supplies no duration.'),
        windowsByRole(lanes),
        table(['Role / control / occurrence',...details.map(d=>d?arm(d.row):'Missing')],keys.map(k=>[k,...indexed.map(m=>cell(m.get(k),k))])),picked);
    }
    if(tab==='Language & audit'||tab==='Code & tests'){
      for(const k of tab==='Code & tests'?['diff']:['reader','worker','task','docs']){
        dialog.append(fold(k+' · line differences',diff(a?.text[k],b?.text[k])));
      }
      if(!view.readOnly)dialog.append(button('Open blind review form',()=>reviewPacket(details.filter(Boolean)),'link'));
    }
    if(tab==='Usage')dialog.append(note('Raw usage includes failures. ≥ indicates incomplete meters. Shared sessions count once. Subscription quotas are unknown.'));
    dialog.append(div('columns',details.map(d=>{
      if(!d)return div('panel','Missing counterpart');
      const r=d.row;
      const col=div('panel',div('eyebrow',r.campaign+' · #'+r.order),title((d.label||arm(r))+'  '+short(r.build.commit)),badge(r.status));
      if(tab==='Decision'){
        col.append(facts({'Checks passed':ratio(r.checks,r.possible),'Defects caught':ratio(r.caught,r.defects),'False failures':r.falseFailures,
          'Accepted jobs':ratio(r.accepted,r.requested),'Cited / reproduced':ratio(r.cited,r.reproduced),'Reader clarity':r.readerClarity,
          'Audit clarity':r.auditClarity,'Audit verified':r.verified,'Citations resolve':r.citations,
          'Worker calls confirmed':r.tested,'Reader calls confirmed':r.reran,'Reader verified':r.readerVerified,'Clean work':r.clean,
          'Record closed':r.closed,'Committed':r.committed,'Standalone test':r.standaloneTest,'Check record':r.checkRecord,
          'Role coverage':r.roleCoverage,'Intact':r.intact,'Independent':r.independent,
          'Review ready':r.reviewReady,'Unclaimed':r.reviewUnclaimed,'Meets requirements':r.compliant}));
        if(Object.keys(r.controls).length)col.append(title('Controls'),facts(Object.fromEntries(Object.entries(r.controls).map(([k,v])=>[k,badge(v)]))));
        col.append(note('Rules · matched/workloads.cjs and matched/scorecard.cjs'));
      }
      if(tab==='Timeline')col.append(title('Recorded sequence'),...d.events.map(e=>fold((e.actor||e.role)+' · '+(e.key||e.tag),describe(e))),
        note('Board at result commit and final state require separate evidence.'),describe(d.boards));
      if(tab==='Language & audit'){
        col.append(title('Recorded evidence'),facts({'Handover clarity':r.readerClarity,'Reader verified':r.readerVerified,
          'Citations resolve':r.citations,'Reader source':r.source+'#'+r.pointer+'/'+r.readerPath}),
          describe(d.audit),note('Derived prose counts use the displayed sample and do not measure clarity.'));
        for(const k of ['reader','worker','task','docs'])col.append(title(k),pre(d.text[k]),fold('Derived prose · hits per 1,000 words',describe(d.prose[k])));
      }
      if(tab==='Code & tests'){
        col.append(title('Recorded code'),facts({'Strict pass':r.strict,'Core':r.core,'Regressions':r.regressions,'Recoveries':r.recoveries}),
          describe(d.code),title('Changed lines'),pre(d.text.diff));
        if(!view.readOnly&&d.identity.evidenceSha256){
          const file=input('Open offline analysis','','file');
          file.accept='.json';
          file.onchange=async()=>{
            try{
              if(!file.files[0]||file.files[0].size>4e6)throw Error();
              const packet=JSON.parse(await file.files[0].text());
              if(packet.campaign!==r.campaign||packet.id!==r.id||packet.digest!==d.identity.evidenceSha256||packet.extractor!==1)throw Error();
              Object.assign(d.text,packet.text);Object.assign(d.prose,packet.prose);
              d.boards=packet.boards;
              d.code.imported={structure:packet.structure,spans:packet.spans,omissions:packet.omissions};
              change(tab);
            }catch{col.append(note('Invalid analysis or different case digest.'))}
          };
          col.append(fold('Load derived analysis · local file',pre('node tools/benchmark-viewer/extract.cjs '+r.campaign+' '+r.id),file));
        }
      }
      if(tab==='Usage'){
        const comp=d.composition;
        const stack=div('stack');
        for(const k of ['input','cacheRead','cacheCreation','output']){
          const s=div(k);
          s.style.flexGrow=String(comp[k]||0);
          stack.append(s);
        }
        col.append(facts({'All roles':(r.complete===false?'≥ ':'')+fmt(r.tokens),'Worker':r.worker,'Meter complete':r.complete,'Tokens / accepted job':r.perJob??r.perJobReason,
          [r.scope+' seconds']:r.duration,'Allowance · s':r.seconds,'Observed USD':r.usd,'Charged USD':r.charged,'Reserved USD':r.reserve}),stack,facts({'Uncached input':comp.input,'Cache reads':comp.cacheRead,'Cache writes':comp.cacheCreation,'Output':comp.output,'Meter total':comp.total}),title('Session components'),describe(d.parts),describe(d.meter));
      }
      if(tab==='Provenance')col.append(title('Recorded source'),code(r.source+'#'+r.pointer),pre(d.snapshot),describe(r.build),
        facts({'Runner':r.runner,'Client':r.client,'Model':r.model,'Effort':r.effort}),describe(d.identity),
        title('Original receipt'),describe(d.original),pre(d.originalError||d.original?.error||'No recorded error'),
        title('Offline amendment'),describe(d.amended),note('A matching digest verifies bytes only. No independent audit is implied.'),
        fold('Recorded input',describe(d.prompts)),fold('Projected fields',describe(r)));
      if(tab==='Provenance'&&!view.readOnly)col.append(button('Use input in playground',()=>{trialSource=d.prompts?.[0]?.text||'';dialog.close();navigate('Playground');draftView()}));
      return col;
    })));
    dialog.scrollTop=0;
  }
  change(initial);
  dialog.showModal();
}
