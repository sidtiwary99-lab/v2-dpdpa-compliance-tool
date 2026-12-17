import {ghost} from './ghost-model.js';

// Pixel follows the customer. Byte looks after the records that travel on.
const chats=[
 ['Byte, what’s DPDPA short for?', 'The Digital Personal Data Protection Act, 2023. It’s India’s law on handling digital personal data.'],
 ['Is the name on my parcel personal data?', 'If it identifies a person, yes. A phone number or delivery address can identify someone too.'],
 ['Why care about one little address?', 'Imagine a stranger learning where you live. Keeping the delivery list private helps protect customers.'],
 ['Does a courier need my birthday to deliver a box?', 'Nope. An address makes sense. Your birthday can stay between us and the cake shop.'],
 ['Can an order number identify someone?', 'It can if the shop can link that number to a particular customer.'],
 ['Is my email for receipts also for ads?', 'Those are different purposes. Check what the customer actually agreed to.'],
 ['My parcel arrived. Can we keep the address forever?', 'Check why it’s still needed and which records must be kept. A full cupboard isn’t a reason.'],
 ['What if I email the order list to the wrong shop?', 'Tell the response team straight away. They can limit access and check who was affected.'],
 ['I’m returning the shoes. Can I reuse the box?', 'Yes! Peel off the old label first. Your name, phone and address could still be on it.'],
 ['A gift for you! Whose details are in the order?', 'Both of ours. You paid for it, but the shop has my name and delivery address too.'],
 ['Can I post a photo of our delivery?', 'Check the picture first. Crop out the shipping label, house number and any faces in the background.']
];
const tabLines={
 B2C:[0,'The parcel’s ours! Click a collection point to see who gets the address.'],
 D2C:[1,'I’ll follow the refund. Click the payment provider to trace it back.'],
 Banks:[1,'Try digital banking. Which details leave the bank for IT support?'],
 B2B:[0,'A work email can still identify a person. Try sales and contracts.'],
 Manufacturing:[1,'Follow a visitor through the gate. Who can see the entry log?'],
 Summary:[1,'Start with the five scores. The gaps explain the numbers.'],
 Exposure:[0,'See those numbered dots? Find the matching area beside the matrix.'],
 Findings:[1,'Check both columns. What’s already working, and what’s missing?'],
 'Action plan':[0,'The owner and target date are right beside each action.'],
 Cover:[1,'My nose says sample report. Check the company name.']
};
const visits={
 home:[0,'I’m Pixel. Byte and I have a parcel to track. Try one of the data channels.'],
 assessment:[1,'Start with your name, work email and organisation. Designation and website are optional.'],
 resources:[1,'Try Checklists for a review, or Board Briefs for a leadership update.'],
 blog:[0,'The monthly briefing sign-up is below. For practical guides, open Resources.'],
 contact:[1,'Can’t find your role? Pick Others and tell the team in your message.'],
 privacy:[0,'I’m checking what happens to the details on this site.'],
 terms:[1,'I’ve sniffed out the terms. The headings are a good place to start.']
};
export function initGuides(){
 const toggle=document.getElementById('guideSwitch');
 const reduced=matchMedia('(prefers-reduced-motion: reduce)');
 const root=document.createElement('div');root.id='guideLayer';
 if(root.showPopover)root.setAttribute('popover','manual');
 document.body.append(root);
 const prop=document.createElement('div');prop.className='guideProp';prop.innerHTML='<i class="parcelCube"><i></i><i></i><i></i></i>';root.append(prop);
 const pets=['Pixel','Byte'].map((name,i)=>{
  const node=document.createElement('aside');
  node.className='ghostGuide '+(i?'byte':'pixel');node.inert=true;
  node.innerHTML='<div class="thought" aria-hidden="true"></div><div class="ghostTalk"><b>'+name+'</b><span></span></div><button type="button" aria-label="Poke the '+(i?'dog':'cat')+'"><canvas aria-hidden="true"></canvas></button>';
  root.append(node);
  const button=node.querySelector('button');
  return {node,button,text:node.querySelector('span'),draw:ghost(node.querySelector('canvas'),!!i),x:0,y:0,angry:0,talk:0};
 });
 let introduced=false,follow=null,parcel=0,paused=0;
 let enabled=true,scene='',until=0,lastActive=Date.now(),lastMove=0,turn=0,lesson=0;
 let nextLesson=Date.now()+30000,quarrel=false,locked=-1,lead=0,prevPoke=-1,lastPoke=0,streak=0;
 let mx=innerWidth*.6,my=innerHeight*.45,lastHint='',lastHintAt=0,missed=false,started=false;
 const page=()=>document.querySelector('main>[id^="view-"]:not(.view-hidden)')?.id.slice(5)||location.pathname.split('/')[1]||'home';
 const muted=()=>!enabled||document.hidden||!!document.querySelector('dialog[open]');
 const typing=()=>document.activeElement?.matches('input:not([type=checkbox]):not([type=radio]),textarea,select,[contenteditable=true]');
 const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
 const width=()=>Math.min(228,innerWidth-22),height=()=>innerWidth<580?65:90;
 const timers=new Set();
 function after(ms,fn){const id=setTimeout(()=>{timers.delete(id);if(!muted())fn()},ms);timers.add(id)}
 function show(i,on){
  const p=pets[i];p.node.inert=!on;p.node.classList.toggle('onscreen',on);
  if(!on){p.node.classList.remove('speaking');if(locked===i)locked=-1}
 }
 function cancel(){
  timers.forEach(clearTimeout);timers.clear();scene='';follow=null;prop.classList.remove('present');
  for(const p of pets){p.node.classList.remove('spar','enraged','listens','thinking');p.angry=0}
 }
 function clear(){
  cancel();
  const stay=!muted()&&page()==='home'&&Date.now()>=paused;
  pets.forEach((p,i)=>{p.node.classList.remove('speaking');show(i,stay&&lead===i)});
  if(stay&&locked<0)nearby(lead);
 }
 function position(i,x,y){
  const p=pets[i];
  p.x=clamp(x,8,innerWidth-236);p.y=clamp(y,80,innerHeight-(innerWidth<650?180:209));
  p.node.style.transform='translate3d('+Math.round(p.x)+'px,'+Math.round(p.y)+'px,0)';
 }
 function dock(i){
  position(i,i?innerWidth-253:25,innerHeight-(innerWidth<650?196:232));
 }
 function nearby(i){
  if(reduced.matches||innerWidth<650)return dock(i);
  const x=mx+(mx>innerWidth*.62?-146:146)-114;
  position(i,x,my-108+(my>innerHeight*.65?-110:45));
 }
 function beside(i,el){
  const b=el?.getBoundingClientRect();
  if(!b||!b.width||b.bottom<55||b.top>innerHeight)return dock(i);
  const form=el.closest('form,#ra-s-quiz'),y=(b.top+b.bottom)/2-138;
  if(form){
   const f=form.getBoundingClientRect();
   if(innerWidth-f.right>245)return position(i,f.right+12,y);
   if(f.left>245)return position(i,f.left-240,y);
  }
  if(!form&&!el.closest('.hero-flow-surface')&&(b.left>255||innerWidth-b.right>255)){
   return position(i,innerWidth-b.right>b.left?b.right+18:b.left-246,y);
  }
  position(i,(b.left+b.right)/2-114,b.top>300?b.top-215:b.bottom+8);
 }
 function line(i,text,angry=false,art=false){
  const p=pets[i];p.text.textContent=text;p.node.classList.add('speaking');
  p.node.classList.remove('listens');p.node.classList.toggle('enraged',angry);
  p.node.classList.toggle('thinking',art&&innerHeight>485);
  if(art)p.node.querySelector('.thought').innerHTML=illustrate(text);
  p.angry=angry?Date.now()+2550:0;p.talk=Date.now()+Math.min(2700,text.length*55);
  show(i,true);paint(i,performance.now());lead=i;
 }
 function start(type,ms,keep=-1){
  cancel();scene=type;
  pets.forEach((p,i)=>{if(i!==keep)show(i,false)});
  after(ms,clear);
 }
 function solo(i,text,angry=false,anchor=false,el=null,force=false){
  if(!text||muted()||Date.now()<paused||(!force&&(['lesson','rescue','poke','fight'].includes(scene)||locked>=0)))return;
  if(text===lastHint&&Date.now()-lastHintAt<5000)return;
  lastHint=text;lastHintAt=Date.now();start('solo',5500,i);follow=el;
  if(el)beside(i,el);else if(anchor)dock(i);else nearby(i);
  line(i,text,angry);
 }
 function hint(text,angry=false,el){
  if(page()!=='home'||typing()||el?.closest('form,.site-header,footer'))return;
  const diagram=el?.closest('.hero-flow-surface');
  const i=angry?0:el?.closest('#assessment-walkthrough')?1:el?.closest('#report-explorer')?0:lead;
  solo(i,text,angry,false,el);
  if(diagram&&follow===el&&el.dataset.heroChannel&&!reduced.matches&&innerWidth>650){
   const next=document.querySelector('[data-hero-processor].is-active');
   if(next)after(2350,()=>{if(follow===el&&locked<0){follow=next;beside(i,next)}});
  }
 }
 function tab(el){
  const entry=tabLines[el.dataset.sector||el.textContent.trim()];
  if(entry)solo(...entry,false,false,el);
 }
 function partner(i,other){
  const p=pets[other],small=innerWidth<580;
  if(small)position(i,p.x,p.y>innerHeight/2?p.y-184:p.y+184);
  else position(i,p.x+(p.x>innerWidth/2-110?-1:1)*262,p.y);
 }
 function story(index=lesson++%chats.length){
  const [q,a]=chats[index];start('lesson',11400,0);
  try{sessionStorage.setItem('dpdp-story',lesson)}catch{}
  dock(0);line(0,q,false,true);
  after(3400,()=>{
   if(innerWidth<650)show(0,false);
   else pets[0].talk=0;
   dock(1);line(1,a,false,innerWidth<650);
  });
  nextLesson=Date.now()+95000;
 }
 function poke(i){
  const now=Date.now(),j=1-i;
  streak=i===prevPoke&&now-lastPoke<4800?streak+1:1;prevPoke=i;lastPoke=now;
  const rescue=streak>=2;
  start(rescue?'rescue':'poke',rescue?6900:4700,i);
  locked=i;
  line(i,i?'GRRR! I’m a guide, not a doorbell!':'HISSS! Poke the button, not the cat!',true);
  if(rescue){
   after(380,()=>{
    partner(j,i);
    line(j,i?'Hiss! Paws off Byte. Nobody bothers my best friend!':'WOOF! Back off! Don’t hurt Pixel. She’s my best friend!',true);
   });
   after(3450,()=>line(i,i?'Thanks, Pixel. You can have the sunny spot.':'Thanks, Byte. I saved you half my biscuit.'));
   after(4900,()=>line(j,i?'Good. I was taking it anyway.':'Half? Best day ever.'));
  }
  nextLesson=now+18500;
 }
 function fight(){
  quarrel=true;start('fight',8700,lead);prop.classList.add('present');
  const small=innerWidth<650;
  const first=turn++%2;
  const lines=first?['Byte! You stole my sunny spot!','I was keeping it warm for you!','Then move your tail.','Fine. Room for two?']:['That box is mine, Byte!','I fetched it! You just sat in it!','You get the packing paper. Deal?','Deal. Best friends again.'];
  for(let i=0;i<2;i++){
   position(i,innerWidth/2-114+(i?1:-1)*(small?70:139),innerHeight*.52-100);
   pets[i].node.classList.add('spar');
  }
  line(0,lines[0],true);show(1,true);pets[1].node.classList.add('listens');
  after(1750,()=>{pets[0].node.classList.add('listens');line(1,lines[1],true)});
  after(4300,()=>{pets[1].node.classList.add('listens');line(0,lines[2]);pets.forEach(p=>p.node.classList.remove('spar'))});
  after(6350,()=>{pets[0].node.classList.add('listens');line(1,lines[3])});
  nextLesson=Date.now()+85000;
 }
 function paint(i,t){
  const p=pets[i],other=pets[1-i],now=Date.now(),still=reduced.matches;
  const look=other.node.inert?clamp((mx-p.x-110)/255,-1,1):(other.x>p.x?1:-1)*.86;
  p.draw(still?1800:t,still?0:look,still?0:clamp((my-p.y-132)/260,-1,1),now<p.angry,!still&&now<p.talk,p.node.classList.contains('spar'));
 }
 function activity(){lastActive=Date.now();if(scene==='fight'&&locked<0)clear()}
 function repaint(){
  toggle.setAttribute('aria-pressed',String(enabled));toggle.querySelector('span').textContent=enabled?'Pets on':'Pets off';
  toggle.title='Turn pet guides '+(enabled?'off':'on');toggle.setAttribute('aria-label',toggle.title);
 }
 try{introduced=sessionStorage.getItem('dpdp-guide-tip')==='1';lesson=Number(sessionStorage.getItem('dpdp-story'))||0}catch{}
 if(root.showPopover)root.showPopover();
 try{enabled=localStorage.getItem('dpdp-guides')!=='off'}catch{}
 repaint();
 toggle.onclick=()=>{
  enabled=!enabled;clear();repaint();activity();
  try{localStorage.setItem('dpdp-guides',enabled?'on':'off')}catch{}
  if(enabled){paused=0;welcome();nextLesson=Date.now()+45000}
 };
 pets.forEach(({button},i)=>{
  button.onclick=()=>poke(i);
  button.onpointerenter=()=>{locked=i};
  button.onpointerleave=()=>{if(locked===i)locked=-1};
 });
 document.addEventListener('pointermove',e=>{
  mx=e.clientX;my=e.clientY;activity();
  if(muted()||scene||page()!=='home'||locked>=0||reduced.matches||e.pointerType!=='mouse'||Date.now()-lastMove<60)return;
  const p=pets[lead];
  if(Math.hypot(mx-p.x-114,my-p.y-155)<102)return;
  lastMove=Date.now();nearby(lead);
 },{passive:true});
 document.addEventListener('pointerover',e=>{mx=e.clientX;my=e.clientY},true);
 document.addEventListener('pointerdown',activity,{passive:true});
 document.addEventListener('keydown',e=>{activity();if(e.key==='Escape'){paused=Date.now()+30000;clear();nextLesson=Date.now()+30000}});
 document.addEventListener('visibilitychange',()=>{activity();clear();nextLesson=Date.now()+8000});
 window.addEventListener('resize',()=>{pets.forEach((p,i)=>{if(!p.node.inert)position(i,p.x,p.y)})});
 let scrollTimer;
 window.addEventListener('scroll',()=>{
  activity();
  if(muted()||scene==='poke'||scene==='rescue')return;
  if(follow){
   const r=follow.getBoundingClientRect();
   if(!follow.isConnected||r.bottom<60||r.top>innerHeight)clear();
   else beside(lead,follow);
  }
  pets.forEach(p=>{if(!p.node.inert)p.node.classList.add('scrolling')});
  clearTimeout(scrollTimer);scrollTimer=setTimeout(()=>pets.forEach(p=>p.node.classList.remove('scrolling')),240);
 },{passive:true});
 const sections=new Map([
 ['assessment-walkthrough',[1,'Byte here. Try the five checks yourself, or watch how the parcel gets its report.']],
 ['report-explorer',[0,'I’ll check the findings. Pick a report tab and compare the gaps.']],
 ['home-data-flow',[1,'Which way did the parcel go? Pick an industry to follow its trail.']],
 ['home-resources-blog-hub',[0,'I found the reading pile. Byte buried the bookmarks.']],
 ['home-contact-section',[1,'Stuck on a finding? You can ask a specialist here.']]
 ]);
 const observer=new IntersectionObserver(entries=>entries.forEach(e=>{
  if(e.isIntersecting&&page()==='home'&&!muted()&&!scene&&!typing()&&Date.now()-lastHintAt>8500){
   solo(...sections.get(e.target.id),false,true);observer.unobserve(e.target);
  }
 }),{rootMargin:'-18% 0px -43% 0px'});
 sections.forEach((v,k)=>{const el=document.getElementById(k);if(el)observer.observe(el)});
 const anchor=document.querySelector('.startNow');let seen=false;
 new IntersectionObserver(([e])=>{
  if(e.isIntersecting){seen=true;return}
  if(seen&&!started&&!missed&&e.boundingClientRect.bottom<0&&anchor.getClientRects().length&&!muted()){
   missed=true;
   const remind=(attempt=0)=>{
    if(started||muted()||page()!=='home'||anchor.getBoundingClientRect().bottom>=0||typing())return;
    if(scene||typing()||Date.now()-lastActive<900||Date.now()-lastHintAt<8500){
     if(attempt<9)setTimeout(()=>remind(attempt+1),1100);
     return;
    }
    solo(1,'↑ Hey, you missed Start free assessment above the report tabs!',false,true);
   };
   setTimeout(remind,1200);
  }
 }).observe(anchor);
 document.addEventListener('click',e=>{if(e.target.closest('[data-route="assessment"]'))started=true});
 let route=page(),arrival=Date.now()+750,scheduled,quietTimer;
 function welcome(){
  if(route==='home'&&!introduced){
   solo(0,'If I get in the way, the paw button at the top turns both of us off.',false,true);
   introduced=true;try{sessionStorage.setItem('dpdp-guide-tip','1')}catch{}
  }else if(route==='blog'&&document.querySelector('#blog-topic-bar button'))solo(0,'Choose a topic to filter the articles. All articles resets the list.',false,true);
  else if(visits[route])solo(...visits[route],false,true);
 }
 function navigate(){
  route=page();paused=0;locked=-1;lead=visits[route]?.[0]||0;cancel();activity();
  pets.forEach((p,i)=>{p.node.classList.remove('speaking');if(route!=='home'||i!==lead)show(i,false)});
  arrival=Date.now()+760;nextLesson=Date.now()+30000;
 }
 const routeObserver=new MutationObserver(()=>{if(page()!==route)navigate()});
 document.querySelectorAll('main>[id^="view-"]').forEach(v=>routeObserver.observe(v,{attributes:true,attributeFilter:['class']}));
 const fieldSelector='input:not(.ra-hp),textarea,[data-role-pill],[data-topic-pill],#ra-f-india button,#ra-f-emp button,#ra-submit,#ra-info,#ra-q-skip,#ra-pdf,#ra-book,.ra-secnav button,#blog-topic-bar button,.blog-card,.blog-featured a,#resources-filter-bar button,.resource-row button,#resources-playbook-btn';
 function contextual(el,force=false){
  if(!el||muted()||el.closest('.view-hidden')||!el.isConnected)return;
  const text=guidance(el);if(!text)return;
  if(route!==page())navigate();
  arrival=Infinity;
  solo(route==='blog'?0:1,text,false,false,el,force);
 }
 document.addEventListener('focusin',e=>{
  if(e.target.closest('.ghostGuide,#guideSwitch'))return;
  clearTimeout(scheduled);
  if(e.target.matches('#ra-q-title')){
   const area=document.querySelector('.ra-q-top .ra-chip')?.textContent;
   solo(1,quiz[area]||'Select the controls you can evidence today. The information icon explains the question.',false,false,e.target,true);
   return;
  }
  contextual(e.target.closest(fieldSelector),true);
 });
 document.addEventListener('pointerover',e=>{
  const el=e.target.closest(fieldSelector);
  if(!el||el.contains(e.relatedTarget)||typing()||muted())return;
  clearTimeout(scheduled);scheduled=setTimeout(()=>{if(el.matches(':hover'))contextual(el)},430);
 });
 document.addEventListener('click',e=>{
  contextual(e.target.closest(fieldSelector));
  const chip=e.target.closest('[data-hero-dataset]')?.dataset.heroDataset;
  if(!muted()&&route==='home'&&['Home Address','Order History'].includes(chip)){
   const choices=chip==='Home Address'?[1,3,6]:[8,9,10];
   story(choices[parcel++%3]);
  }
 },true);
 document.addEventListener('input',e=>{
  if(e.target.matches('input,textarea')&&scene==='solo'){
   clearTimeout(quietTimer);quietTimer=setTimeout(()=>{if(typing()&&scene==='solo'&&follow===e.target)clear()},1500);
  }
 });
 let hidden=false;
 setInterval(()=>{
  if(muted()){if(!hidden){hidden=true;clear()}return}
  if(hidden){hidden=false;clear()}
  const now=Date.now();
  if(now<paused)return;
  if(now>=arrival){arrival=Infinity;if(!scene&&!typing())welcome()}
  if(route!=='home'||typing()||scene||locked>=0)return;
  if(pets[lead].node.inert&&arrival===Infinity)clear();
  if(document.querySelector('.hero-section').getBoundingClientRect().bottom<innerHeight*.52)return;
  if(!quarrel&&now-lastActive>=24000&&!reduced.matches){fight();return}
  if(now>=nextLesson&&now-lastHintAt>16000&&now-lastActive<9000)story();
 },250);
 let lastDraw=0;
 setInterval(()=>{
  if(muted()||reduced.matches||(!scene&&Date.now()-lastDraw<125))return;
  lastDraw=Date.now();
  pets.forEach((p,i)=>{if(!p.node.inert)paint(i,performance.now())});
 },55);
 return {hint,tab};
}
const fields={
 name:'Enter your own name here. The organisation has a separate field.',
 designation:'Your job title is optional. You can leave it blank.',
 email:'Use your work email address and check the domain for typos.',
 company:'Use the name of the organisation you want to assess. It appears on the report.',
 website:'Optional. Use your organisation’s public website, or skip this field.',
 employees:'Choose one range for the whole organisation you’re assessing.',
 india:'Select every connection that applies. Choose “None of these” only if none apply.'
};
const quiz={
 Governance:'Think of who owns privacy decisions and where their responsibilities are recorded.',
 'Data inventory':'Start with the people you hold data about. Then check what your register actually records.',
 'Notice and consent':'Check the sign-up screen and the consent records behind it.',
 'Tracking and marketing':'Think about analytics, advertising pixels and marketing on your website or app.',
 'Workforce data':'Include recruitment and former employees when checking HR records.',
 'Children’s data':'Check whether any service collects details about children or people represented by a guardian.',
 'Security safeguards':'Use access logs, test records and technical settings to confirm each control.',
 'Breach response':'Look for a named response team, an escalation process and the last drill.',
 'Data Processors':'Check signed agreements and your list of vendors that handle personal data.',
 'Rights and grievances':'Think about how a request reaches your team and how you record its resolution.',
 'Retention and erasure':'Compare the written retention schedule with what actually gets deleted.'
};
const byId={
 'ra-c-report':'Read the notice above. Only tick this required box if you agree.',
 'ra-c-mkt':'Updates are optional. You can continue without choosing them.',
 'ra-submit':'Check the required fields, employee range, India options and report consent.',
 'ra-q-skip':'Skipping leaves this question out of your score.',
 'ra-info':'Open this explanation if you’re unsure what the question covers.',
 'ra-pdf':'Choose Save as PDF in the print dialog to keep your report.',
 'ra-book':'This opens the consultation form for your assessment.',
 'resources-playbook-btn':'Open the playbook for an overview, or browse individual resources below.',
 'blog-newsletter-input':'Enter an email only if you want the monthly briefing. Read the notice below first.'
};
function guidance(el){
 const field=el.closest('[data-f]')?.dataset.f;
 if(byId[el.id])return byId[el.id];
 if(fields[field])return fields[field];
 if(el.closest('#resources-filter-bar'))return {
 'All Resources':'This brings back the full list. Choose a category to narrow it down.',
 Checklists:'Start here to work through controls with the people responsible for them.',
 'Notice Templates':'Look here for examples of how to explain which data you collect and why.',
 'Engineering Specs':'Use these with the team building your consent and data workflows.',
 'Board Briefs':'Start here if you’re preparing an update for leadership.'
 }[el.textContent.trim()];
 if(el.closest('.resource-row'))return 'Use the button on this row to download a short text brief for this resource.';
 if(el.closest('#blog-topic-bar'))return el.textContent.trim()==='All articles'?'Show the full reading list again.':'Select this topic to narrow the list, then open an article by its title.';
 if(el.closest('.blog-card,.blog-featured'))return 'Open the article here. Return to Blog to keep browsing.';
 if(el.matches('[data-role-pill]'))return 'Pick your closest role or choose Others. You can explain your role in the message.';
 if(el.matches('[data-topic-pill]'))return 'Choose the main reason for contacting us. Add any extra questions in the message.';
 if(el.closest('.ra-secnav'))return 'Use these tabs to jump between sections of your report.';
 return {fullName:'Enter the name the team should use when replying.',workEmail:'Use a work address where you can receive a reply.',organization:'You can add your organisation and sector here to give the team context.',queryText:'Describe the process, the problem and your timeline. Leave out personal records and confidential files.',consentCheck:'Review the privacy notice and tick only if you agree to the use described here.'}[el.name];
}
function illustrate(text){
 const drawings={
 parcel:'M7 14 22 7l15 7v18l-15 8-15-8zM7 14l15 8 15-8M22 22v18M14 11l16 7v7M42 24h3m4 0h3m3-2 13-11 13 11m-23-1v15h20V21M65 36v-9h6v9',
 label:'M12 7h61v32H12ZM20 16h16m-16 7h24m-24 7h12m18-14v14m5-14v14m4-14v14m6-14v14',
 photo:'M17 12h50v27H17ZM30 12l4-6h15l5 6M42 16a9 9 0 1 0 .01 0M58 18h2',
 gift:'M22 20v19h40V20M18 14h48v7H18zM42 14V39M42 14C20 15 27-6 42 14 56-6 66 15 42 14Z',
 note:'M24 5h36v36H24ZM32 14h20m-20 7h14m-14 7h9m3 5 4 3 7-9'
 };
 const kind=/photo|picture/i.test(text)?'photo':/gift/i.test(text)?'gift':/label|number|email|returning/i.test(text)?'label':/parcel|delivery|box|address|courier/i.test(text)?'parcel':'note';
 return '<svg viewBox="0 0 86 46" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="'+drawings[kind]+'"/></svg>';
}
