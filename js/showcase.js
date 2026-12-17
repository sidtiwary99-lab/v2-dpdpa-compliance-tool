/* Homepage presentation only. Sample responses are isolated from the visitor’s assessment. */
const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
const sectors = [
  {name:'B2C',title:'Every customer interaction leaves a trail.',text:'An enquiry, a purchase, a support call: personal data supports each stage of the customer relationship.',people:'Customers · Prospects · Employees',center:'Consumer business',inputs:[['Enquiry form','Name · Email ID'],['Purchase','Phone number · Address'],['Customer support','Customer ID · Call records']],outputs:[['CRM platform','Contact details · Preferences'],['Service partner','Booking · Contact details'],['Marketing tools','Email ID · Campaign activity']],focus:'Map collection channels, marketing permissions, customer rights requests, and access by external service providers.'},
  {name:'D2C',title:'From first click to doorstep.',text:'Your storefront, checkout, delivery partner, and loyalty programme each handle part of the customer journey.',people:'Shoppers · Subscribers · Employees',center:'D2C brand',inputs:[['Online store','Device ID · Email ID'],['Checkout','Name · Delivery address'],['Returns & support','Order ID · Phone number']],outputs:[['Payment provider','Transaction reference'],['Delivery partner','Address · Contact number'],['CRM & loyalty','Purchase history · Preferences']],focus:'Review tracking choices, checkout notices, logistics sharing, and how long customer records are retained.'},
  {name:'Banks',title:'Trust runs through every transaction.',text:'Account opening, service requests, and daily banking bring personal information into multiple teams and service channels.',people:'Account holders · Applicants · Employees',center:'Bank',inputs:[['Account opening','Name · KYC records'],['Digital banking','Customer ID · Device data'],['Branch support','Phone number · Requests']],outputs:[['Core banking','Account records'],['IT support provider','Device diagnostics'],['Branch service desk','Verified service request']],focus:'Distinguish regulatory processing from optional uses, and review access, outsourcing, retention, and customer rights.'},
  {name:'B2B',title:'Business contacts are people, too.',text:'Even when your customers are companies, the people you hire, sell to, and work with share personal data.',people:'Client contacts · Candidates · Employees',center:'B2B company',inputs:[['Sales & contracts','Name · Work email'],['Recruitment','CV · Contact details'],['Vendor onboarding','Contact person details']],outputs:[['Sales CRM','Business contact records'],['HR & payroll','Employee records'],['Cloud platforms','Hosted business records']],focus:'Map business contact and workforce data, assess vendor roles, and align notices and contracts with actual processing.'},
  {name:'Manufacturing',title:'People power the production line.',text:'Workforce management, factory access, dealer networks, and supplier relationships all create personal data touchpoints.',people:'Workers · Contractors · Dealers · Visitors',center:'Manufacturer',inputs:[['HR & attendance','Employee ID · Attendance'],['Factory access','Visitor details · CCTV'],['Dealer network','Name · Phone number']],outputs:[['Payroll provider','Employee ID · Hours worked'],['Security vendor','Access records'],['ERP & dealer CRM','Contact · Account records']],focus:'Review workforce and contractor data, CCTV access, retention, and sharing with payroll and security vendors.'},
];
function initTabs(id, panelId, data, render){
 const list=document.getElementById(id), panel=document.getElementById(panelId); if(!list||!panel)return;
 function select(i,focus=false){list.querySelectorAll('[role="tab"]').forEach((b,j)=>{b.setAttribute('aria-selected',String(i===j));b.tabIndex=i===j?0:-1;if(i===j&&focus)b.focus();});panel.setAttribute('aria-labelledby',`${id}-${i}`);panel.innerHTML=render(data[i]);}
 data.forEach((d,i)=>{const b=document.createElement('button');b.type='button';b.id=`${id}-${i}`;b.role='tab';b.setAttribute('aria-controls',panelId);b.textContent=d.name;b.addEventListener('click',()=>select(i));b.addEventListener('keydown',e=>{let j;if(e.key==='ArrowRight')j=(i+1)%data.length;if(e.key==='ArrowLeft')j=(i-1+data.length)%data.length;if(e.key==='Home')j=0;if(e.key==='End')j=data.length-1;if(j!==undefined){e.preventDefault();select(j,true);}});list.append(b);});select(0);
}
const $=id=>document.getElementById(id);
const scenes=[...document.querySelectorAll('.hero-backdrop')];
setInterval(()=>{if(!reduced.matches && !document.hidden) scenes.forEach(el=>el.classList.toggle('is-current'))},8500);
import {mount} from './retail.js?v=consent1';
mount(initTabs);
Object.assign(sectors[0],{name:'B2C',center:'Online retailer',title:'From checkout to the front door.',text:'Follow the details a customer shares when buying a pair of shoes.',inputs:[['Checkout','Delivery address'],['Payment','Transaction reference'],['Returns','Order number']],outputs:[['Courier','Delivery address'],['Accounts team','Transaction reference'],['Support desk','Order number']]});
const paths=[
 [[0,0,'Deliver the parcel','Does the courier receive only what it needs for delivery?'],[1,1,'Reconcile a payment','Who can look up the transaction reference?'],[2,2,'Arrange a return','When does the support ticket close and who retains a copy?']],
 [[1,1,'Deliver an order','Does the courier still need the address after delivery?'],[0,2,'Manage campaigns','How does a shopper opt out of marketing?'],[2,0,'Process a refund','Can the refund use a transaction reference alone?']],
 [[0,0,'Open an account','Which teams can access verification documents?'],[1,1,'Resolve a login issue','What device details reach the service provider?'],[2,2,'Resolve a branch request','How is the customer verified before records are shared?']],
 [[0,0,'Manage an enquiry','Who has access to the business contact in the CRM?'],[1,1,'Onboard a successful applicant','Which application details move to the employee file?'],[2,2,'Maintain supplier records','When are obsolete contact details removed?']],
 [[0,0,'Calculate pay','Which attendance details does the payroll provider need?'],[1,1,'Manage site entry','Who reviews access records and when are they erased?'],[2,2,'Manage dealer accounts','How are former dealer contacts removed?']]
];
const marks=[
 'M3 5h3l3 12h10l3-9H7M10 20h1m6 0h1',
 'M4 7l8-4 8 4v10l-8 4-8-4ZM4 7l8 4 8-4m-8 4v10M8 5l8 4',
 'M2 9l10-6 10 6ZM5 12v6m5-6v6m4-6v6m5-6v6M3 21h18',
 'M3 21V4h12v17m0-11h6v11M7 8h1m3 0h1m-5 5h1m3 0h1M1 21h22',
 'M2 21V10l6 4v-4l6 4 2-11h3l3 18ZM6 17h1m4 0h1m4 0h1'
];
const icon=i=>'<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="'+marks[i]+'"/></svg>';
const evidence=[
 ['Review the delivery export and remove fields unrelated to shipping.','Compare access permissions with the finance team roster.','Check the ticket closure date and deletion schedule.'],
 ['Check the courier’s retention settings for completed orders.','Compare the CRM audience with the latest opt-out list.','Inspect a redacted refund request for unnecessary fields.'],
 ['Review access logs for a sample of customer files.','Check the diagnostic fields included in support tickets.','Review how branch staff confirm the identity of callers.'],
 ['Check who can export the prospect list.','Compare the applicant file with the employee onboarding record.','Review the supplier directory for outdated contact details.'],
 ['Compare the payroll export with fields used to calculate pay.','Check who can retrieve recordings and when footage expires.','Compare active CRM users with the current dealer register.']
];
function sector(d){
 const i=sectors.indexOf(d);
 const nodes=side=>paths[i].map((route,j)=>{
 const [title,fields]=side?d.outputs[route[1]]:d.inputs[route[0]];
 return '<button data-path="'+j+'"><small>0'+(j+1)+'</small><span><strong>'+title+'</strong><em>'+fields+'</em></span></button>';
 }).join('');
 const curves=[48,154,260].map((y,k)=>'<path data-wire="'+k+'" d="M0 '+y+' C165 '+y+' 100 154 240 154 S355 '+y+' 480 '+y+'"/>').join('');
 return '<div class="industry-copy"><div><span class="eyebrow">'+d.name+'</span><h3>'+d.title+'</h3><p>'+d.text+'</p></div><div class="people-label"><span>DATA PRINCIPALS</span><p>'+d.people+'</p></div></div>'+
 '<div class="network"><div class="bankNodes"><h4>Collection</h4>'+nodes(0)+'</div><div class="junction"><svg class="wires" viewBox="0 0 480 308" preserveAspectRatio="none" aria-hidden="true">'+curves+'</svg><div class="hub">'+icon(i)+'<strong>'+d.center+'</strong><span id="purpose"></span></div></div><div class="bankNodes"><h4>Recipient</h4>'+nodes(1)+'</div></div><div id="trace" aria-live="polite"></div>';
}
const panel=$('sector-panel');
function trace(j=0){
 const i=Number(panel.getAttribute('aria-labelledby').split('-').pop()),d=sectors[i];
 const [a,b,purpose,check]=paths[i][j];
 panel.querySelectorAll('[data-path]').forEach(button=>button.setAttribute('aria-pressed',String(+button.dataset.path===j)));
 panel.querySelectorAll('[data-wire]').forEach(p=>p.classList.toggle('lit',+p.dataset.wire===j));
 $('purpose').textContent=purpose;
 $('trace').innerHTML='<div class="routeReview"><div><small>ROUTE 0'+(j+1)+' / 03 &nbsp; · &nbsp; '+d.inputs[a][0]+' → '+d.outputs[b][0]+'</small><h4>'+check+'</h4><p>'+evidence[i][j]+'</p></div><button id="nextRoute">Next route →</button></div>';
 $('nextRoute').onclick=()=>{trace((j+1)%3);$('nextRoute').focus({preventScroll:true})};
}
initTabs('sector-tabs','sector-panel',sectors,d=>{const html=sector(d);queueMicrotask(()=>trace());return html});
document.querySelectorAll('#sector-tabs button').forEach((b,i)=>{b.dataset.sector=sectors[i].name;b.insertAdjacentHTML('afterbegin',icon(i))});
panel.onclick=e=>{const b=e.target.closest('[data-path]');if(b)trace(+b.dataset.path)};
