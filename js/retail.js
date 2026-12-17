import {QUESTIONS,QMAP,compute,fmtDay} from './dpdpa-engine.js';
import {reportMarkup} from './assessment.js';

const steps=[
 ['Q2','Inventory','At checkout','A shopper buys a pair of shoes. The store records contact details, a delivery address and a transaction reference. What goes into its data register?',['B1','B2','B4'],'I like boxes. I like knowing where they go, too.'],
 ['Q3','Consent','At sign-up','The shopper wants delivery updates. The marketing team also wants to send offers. Can the shopper make those choices separately?',['B1','B2','B3','B5','B7','B9'],'A receipt is not an invitation to send 42 offers.'],
 ['Q7','Security','In the warehouse','A fulfilment associate opens an order on a shared terminal. Which safeguards protect the customer record?',['B1','B2','B4','B5','B6'],'Nine lives. One login per person, please.'],
 ['Q9','Processors','With a courier','The courier receives an address and phone number. The store also uses a cloud platform to manage returns. What has it checked?',['B1','B3','B4','B5'],'I checked the box. Who checked the courier contract?'],
 ['Q8','Response','After a misdirected export','A support agent sends the order spreadsheet to the wrong supplier. Who escalates the incident and tests the response?',['B1','B2','B3','B4'],'A fire drill for spreadsheets? Count me in.']
].map(([id,name,place,story,preset,tip])=>({id,name,place,story,preset,tip,q:QMAP[id],part:QMAP[id].parts.find(p=>p.id==='B')}));
export function makeSample(values) {
 if(!steps.every(({id})=>values[id]?.length))return null;
 const answers=Object.fromEntries(QUESTIONS.map(({id})=>[id,values[id]?{B:[...values[id]]}:{skipped:true}]));
 Object.assign(answers.Q2,{A1:['customers','employees'],A2:['financial']});
 const r=compute(answers,{company:'Sample Retail Co.',employees:'51–200',indiaPresence:['entity','offer']},Date.now(),'retail');
 return {r,html:reportMarkup(r,answers,true)};
}
export function mount(initTabs){
 const $=id=>document.getElementById(id),shot=$('shot'),rail=$('rail'),tryBtn=$('tryTour'),explore=$('report-explorer');
 const dock=$('dockActions');
 const reduce=matchMedia('(prefers-reduced-motion: reduce)');
 let values={},i=0,manual=reduce.matches,elapsed=0,last=0,stage=-1,visible=false,frame,report,pages=[],timer;
 const leaf=k=>'<div class="leaf" inert aria-hidden="true"><div class="ra-report">'+pages[k]+'</div></div>';
 const actionDate=a=>fmtDay(a.phase>=3?report.r.plan.end:report.r.plan.seg[a.phase]);
 const intro=(tag,title,body,extra='')=>'<div class="narrative"><span class="eyebrow">'+tag+'</span><h3>'+title+'</h3><p>'+body+'</p>'+extra+'</div>';
 const btn=(name,cmd,primary=false)=>'<button data-cmd="'+cmd+'" class="'+(primary?'tprimary':'quiet')+'">'+name+'</button>';
 function bar(){
 rail.innerHTML=steps.map((s,k)=>'<span class="'+(k===i?'current':values[s.id]?.length?'done':'')+'"><b>'+(values[s.id]?.length?'✓':'0'+(k+1))+'</b> '+s.name+'</span>').join('');
 }
 function question(){
 const s=steps[i],p=s.part;
 bar();
 shot.className=manual?'manual':'watching';
 const opts=manual?[...p.options,...(p.exclusive||[])]:[...p.options.filter(o=>s.preset.includes(o.id)).slice(0,2),p.options.find(o=>!s.preset.includes(o.id))];
 shot.innerHTML=intro('0'+(i+1)+' / 05 &nbsp; · &nbsp; '+s.place,s.q.title,s.story,
 '<div class="context">'+s.q.ref+'</div>')+
 '<div class="desk"><small>'+(manual?'SELECT ALL THAT APPLY':'SAMPLE RESPONSES &nbsp; / &nbsp; HIGHLIGHTS')+'</small><h4>'+p.label+'</h4>'+
 opts.map(o=>'<label class="checkline"><input type="checkbox" value="'+o.id+'" '+(values[s.id]?.includes(o.id)?'checked ':'')+(manual?'':'disabled')+'><span>'+o.label+'</span></label>').join('')+
 (manual?'<div class="stepNav">'+(i?btn('← Back','back'):'<span>Required</span>')+btn(i===4?'Generate report →':'Next question →','next',true)+'</div>':
 '<svg class="pointerDemo" aria-hidden="true" viewBox="0 0 28 34"><path fill="white" stroke="black" stroke-width="1.3" d="M2 2L26 17L16 18L22 29L16 32L10 21L3 29Z"/></svg><div class="stepNav"><span>'+s.preset.length+' of '+p.options.length+' in place</span><span>'+s.name+' &nbsp; →</span></div>')+'</div>';
 if(manual)shot.querySelector('[data-cmd=next]').disabled=!values[s.id]?.length;
 }
 function compile(){
 if(!steps.every(s=>values[s.id]?.length))return;
 i=5;bar();report=makeSample(values);
 const t=document.createElement('template');t.innerHTML=report.html;
 pages=[...t.content.children].map(el=>{el.removeAttribute('id');return el.outerHTML});
 shot.innerHTML='<div class="compile"><div class="scan"></div><small>5 OF 5 ANSWERED</small><h3>Generating your report</h3><p>Scoring controls · Mapping exposure · Ranking actions</p></div>';
 }
 function result(k){
 const r=report.r,rs=r.recs;
 const plan=()=>'<div class="desk plan"><small>PRIORITISED ACTION PLAN &nbsp; / &nbsp; '+rs.length+' ACTIONS</small>'+rs.slice(0,3).map((a,j)=>'<div class="task"><b>0'+(j+1)+'</b><div><strong>'+a.rec+'</strong><div><em class="'+a.pri+'">'+a.pri+'</em> '+a.q.owner+' · '+actionDate(a)+'</div></div></div>').join('')+(!rs.length?'<h4>All selected controls are in place. Keep evidence of your checks.</h4>':'')+btn('Inspect action plan →','actions')+'</div>';
 if(k===6)shot.innerHTML=intro('EXECUTIVE SUMMARY','Your five-area score.',r.band.name+'. The six areas outside this sample are excluded from the calculation.')+'<div class="desk"><div class="totalNum">'+r.score+'<span> / 100</span></div>'+steps.map(s=>'<div class="meter">'+s.name+'<i style="--v:'+r.doms[s.id].pct+'%"></i>'+r.doms[s.id].pct+'%</div>').join('')+'</div>';
 if(k===6.5)shot.innerHTML=intro('REGULATORY EXPOSURE','Where is the risk concentrated?',r.recs.length?'The report pairs the likelihood of a gap with its impact. Open the matrix to see the five areas.':'All five areas meet the threshold in this example.',btn('Open risk matrix →','risk'))+'<div class="folio">'+leaf(0)+leaf(2)+'</div>';
 if(k===7)shot.innerHTML=intro('DETAILED FINDINGS',rs.length+' control gaps.',rs[0]?.gap||'The responses indicate all five areas meet the threshold.',btn('See findings','findings'))+plan();
 if(k===8){
 shot.className='finished';
 shot.innerHTML=intro('READINESS REPORT &nbsp; / &nbsp; '+pages.length+' PAGES',r.score+'/100 readiness.',rs.length+' gaps across five assessed areas. Review the evidence and target dates before assigning the work.','<div class="context">Your report is ready below ↓</div>')+plan();
 tryBtn.textContent=manual?'Edit answers':'Try it yourself';
 if(dock.hidden){
 $('dockTitle').textContent=r.score+'/100 readiness · '+rs.length+' gaps';
 dock.hidden=false;explorer();
 }
 }
 }
 function explorer(){
 explore.hidden=false;
 const r=report.r;
 const items=['Summary','Exposure','Findings','Action plan','Cover'].map((name,j)=>({name,k:[1,2,3,4,0][j]}));
 $('report-tabs').replaceChildren();
 initTabs('report-tabs','report-panel',items,({k})=>{
 const title=['Sample Retail Co.','Executive summary','Regulatory exposure and risk','Detailed findings','Prioritised action plan'][k];
 const body=['A fictional Indian online retailer with 51–200 employees. The scenario includes customer, employee and financial data.',r.score+'/100 · '+r.band.name+'. Compare the five area scores and check the reasons for any critical gaps.','See how likelihood and impact combine for the five areas. The matrix links each numbered point to a control area.','Compare safeguards in place with gaps, grouped by area and linked to the relevant provision.',r.recs.length+' actions ranked by urgency. Each entry includes the gap, responsible function, priority and target date.'][k];
 return '<div class="feature-copy"><span class="eyebrow">PAGE 0'+(k+1)+' / 0'+pages.length+'</span><h3>'+title+'</h3><p>'+body+'</p><button class="showcase-link" data-page="'+k+'">Read this section →</button></div><div class="pageMat">'+leaf(k)+'</div>';
 });
 }
 const dialog=document.createElement('dialog');dialog.id='reader';
 dialog.innerHTML='<div class="readBar"><strong>Sample report</strong><button data-save>Save as PDF ↓</button><button data-close>Close ×</button></div><div class="ra-report"></div>';
 document.body.append(dialog);
 dialog.querySelector('[data-close]').onclick=()=>dialog.close();
 dialog.querySelector('[data-save]').onclick=save;
 function openPage(k){
 const doc=dialog.querySelector('.ra-report');doc.innerHTML=report.html;
 doc.querySelectorAll('[id^=rp-]').forEach(p=>p.removeAttribute('id'));
 dialog.showModal();dialog.scrollTop=doc.children[k].offsetTop-68;
 }
 function save(){
 const copy=document.createElement('div');copy.className='ra-report samplePrint';copy.innerHTML=report.html;
 document.body.append(copy);document.body.classList.add('samplePrinting');
 const orig=document.title;document.title='Sample Retail Co - DPDPA Readiness Report';
 const clean=()=>{window.removeEventListener("afterprint",clean);copy.remove();document.body.classList.remove('samplePrinting');document.title=orig;};
 window.addEventListener('afterprint',clean,{once:true});
 try{window.print()}finally{clean()}
 }
 $('report-panel').onclick=e=>{const b=e.target.closest('[data-page]');if(b)openPage(+b.dataset.page)};
 function start(edit=false){
 cancelAnimationFrame(frame);clearTimeout(timer);if(!edit)values={};
 rail.style.setProperty("--elapsed","0%");manual=true;report=null;dock.hidden=true;$('dockTitle').textContent='Five-area assessment';explore.hidden=true;i=0;tryBtn.textContent='Start over';question();
 }
 tryBtn.onclick=()=>start(manual&&!!report);
 shot.onchange=e=>{
 if(!manual||!e.target.matches('input'))return;
 const boxes=[...shot.querySelectorAll('input')],el=e.target;
 if(el.checked)boxes.forEach(b=>{if(b!==el&&(el.value.startsWith('X')||b.value.startsWith('X')))b.checked=false});
 values[steps[i].id]=boxes.filter(b=>b.checked).map(b=>b.value);
 shot.querySelector('[data-cmd=next]').disabled=!values[steps[i].id].length;
 if(el.checked)cat(steps[i].tip);
 };
 dock.onclick=shot.onclick=e=>{
 const cmd=e.target.closest('[data-cmd]')?.dataset.cmd;if(!cmd)return;
 if(cmd==='pdf')return save();
 if(['open','actions','findings','risk'].includes(cmd))return openPage({open:0,risk:2,actions:4,findings:3}[cmd]);
 if(cmd==='next'&&!values[steps[i].id]?.length)return;
 if(cmd==='next'&&i===4){compile();timer=setTimeout(()=>result(8),reduce.matches?0:950)}
 else{i+=cmd==='next'?1:-1;question()}
 if($('theatre').getBoundingClientRect().top<0)$('theatre').scrollIntoView({block:'start',behavior:reduce.matches?'instant':'smooth'});
 };
 function tick(now){
 if(manual||!visible||document.hidden||dialog.open)return;
 if(last)elapsed+=Math.min(100,now-last);last=now;
 const k=elapsed<13000?Math.floor(elapsed/2600):elapsed<14500?5:elapsed<17000?6:elapsed<19500?6.5:elapsed<22000?7:8;
 if(k!==stage){
 stage=k;
 if(k<5){i=k;question()}
 else if(k===5)compile();else result(k);
 }
 if(k<5){
 const ms=elapsed%2600,boxes=shot.querySelectorAll('input'),ptr=shot.querySelector('.pointerDemo');
 const b=boxes[ms<1180?0:1];ptr.style.top=(b.parentElement.offsetTop+b.offsetTop+10)+'px';ptr.style.left=(b.parentElement.offsetLeft+b.offsetLeft+10)+'px';
 boxes[0].checked=ms>650;boxes[1].checked=ms>1650;
 if(ms>1650&&!values[steps[k].id]){values[steps[k].id]=steps[k].preset;bar()}
 }
 rail.style.setProperty('--elapsed',Math.min(100,elapsed/240)+'%');
 if(elapsed>=24000){elapsed=0;stage=-1;values={}}
 frame=requestAnimationFrame(tick);
 }
 function resume(){cancelAnimationFrame(frame);last=0;if(!manual&&visible&&!document.hidden )frame=requestAnimationFrame(tick)}
 new IntersectionObserver(([e])=>{visible=e.isIntersecting;resume()},{threshold:0}).observe($('assessment-walkthrough'));
 document.addEventListener('visibilitychange',resume);dialog.onclose=resume;
 reduce.addEventListener('change',()=>{if(reduce.matches&&!manual)start()});
 if(manual)start();else question();
 setupMotion();
}
import {initGuides} from './guides.js?v=consent1';
let cat=()=>{};
function setupMotion(){
 const guides=initGuides();
 cat=guides.hint;
 function hint(el){
 if(!el||el.closest('.ghostGuide,#guideSwitch,#reader'))return;
 const cat=(message,scared)=>guides.hint(message,scared,el);
 const messages={
 'Website & Forms':'A form can collect an IP address before anyone types a word.',
 'WhatsApp Leads':'A chat ends. Where does the phone number go next?',
 'Mobile App & SDK':'One tiny SDK can introduce a whole new recipient.',
 'Support & Email':'Check the attachments. That’s where the surprises hide.',
 'Cloud Storage':'Who else has a key to this cupboard?',
 'CRM & Marketing':'Can the CRM tell a receipt from a promotion?',
 'Analytics Engine':'Even a device ID can leave paw prints.',
 'hero-fiduciary-core':'You decide why the data is used. That’s the big chair.',
 'Home Address':'Deliver the parcel, then check who keeps the address.',
 'Order History':'An order can outlive the shoes. Check the retention period.',
 'Email Address':'A receipt and a newsletter have different purposes.',
 'Phone Number':'Who can export that contact list?',
 'Device & IP':'A trail without a name can still point to someone.',
 'Name':'Check which teams actually need the name.',
 'risk':'Impact meets likelihood. Watch the top right.',

 'tryTour':'Your turn. Five questions. No email ambush.',
 'next':'Every tick changes what lands in your report.',
 'pdf':'Take the evidence with you. I’ll stay here.',
 'actions':'A deadline and an owner. My kind of paper trail.',
 'findings':'I found a loose thread. Shall we follow it?',
 'assessment':'The full assessment checks all eleven areas.',
 'contact':'Time to call in a human.',
 'resources':'I’ve been guarding the reading list.',
 'Exposure':'Risk matrix ahead. Watch the top right.',
 'Action plan':'The urgent ones go first. Even before my dinner.',
 'Findings':'Both sides matter. Check what’s in place, too.',
 'Checkout':'A delivery address starts quite a journey.',
 'Payment':'The transaction reference leaves a trail.',
 'Returns':'Even a returned order leaves records behind.',
 'Banks':'Who can see that KYC file?',
 'Manufacturing':'Visitor logs count too. Even paw prints?',
 'B2B':'Business contacts are people, too.',
 'D2C':'Watch where that checkout sends your details.',
 'B2C':'Follow the parcel. I’ll take the box.'
 };

 if(el.dataset.route==='assessment'){cat('Click here for your company’s assessment.');return}
 if(el.matches('[role=tab]')){guides.tab(el);return}
 const key=el.id==='tryTour'?el.id:el.dataset.cmd||el.dataset.route||el.dataset.sector||el.textContent.trim();
 if(el.matches('[data-path]')){cat('Click here to trace '+el.querySelector('strong').textContent+'.');return}
 if(el.matches('.checkline,.ra-opt')){
 const danger=el.querySelector('input')?.value.startsWith('X')||/none of these|no formal|no breach|no defined|not been inventoried/i.test(el.textContent);
 cat(danger?'No controls? Every hair on my back just stood up.':'Tick only what you can back up with evidence.',danger);
 }else if(messages[key])cat(messages[key],key==='Exposure'||key==='findings'||key==='risk');
 else if(el.matches('[data-path]'))cat('Follow the line. Who gets the data at the other end?');
 }
 const selector='button,#hero-fiduciary-core,.checkline,.ra-opt,[data-route]';
 document.addEventListener('pointerover',e=>{const el=e.target.closest(selector);if(el&&!el.contains(e.relatedTarget))hint(el)});
 document.addEventListener('focusin',e=>{if(e.target.matches(':focus-visible'))hint(e.target.closest(selector))});
 document.addEventListener('click',e=>{if(e.target.closest('button'))hint(e.target.closest('button'))});
 document.addEventListener('change',e=>{if(e.target.matches('.checkline input:checked')&&e.target.value.startsWith('X'))cat('Yikes. That gap made my fur stand up!',true)});

 const io=new IntersectionObserver(entries=>entries.forEach(e=>{
 if(e.isIntersecting)e.target.classList.add('entered');
 else if(e.boundingClientRect.top>0||!e.target.getClientRects().length)e.target.classList.remove('entered');
 }),{threshold:0});
 document.querySelectorAll('.hero-copy,.hero-flow-surface,.showcase-section,.showcase-heading,.tourIntro,#theatre,.section-heading,.ra-head,.resource-card,.faq-item,#home-contact-section').forEach(el=>{el.classList.add('cinema');io.observe(el)});
}
