const key='dpdp_choice',days=180,root=document.documentElement;
const sessionKeys=['dpdp-guide-tip','dpdp-story','dpdp-case','dpdp-quiet'];
function read(){
 try{
  const v=document.cookie.split(';').map(s=>s.trim()).find(s=>s.startsWith(key+'='))?.split('=')[1];
  return /^v2-[01][01]$/.test(v)?v:v==='v1-no'?'v2-00':v==='v1-yes'?v:null;
 }catch{return null}
}
function erase(){for(const k of sessionKeys)try{sessionStorage.removeItem(k)}catch{}}
const allowed=()=>['v1-yes','v2-10','v2-11'].includes(read());
const analytics=()=>['v2-01','v2-11'].includes(read());
window.dpdpChoices=Object.freeze({allowed});
if(!allowed())erase();
const box=document.createElement('aside');
box.id='cookiePanel';box.hidden=true;box.setAttribute('aria-labelledby','cookieTitle');
box.innerHTML=`<div class="cookieTop"><span>PRIVACY CONTROLS</span><button type="button" id="cookieClose" aria-label="Close cookie settings">×</button></div>
<h2 id="cookieTitle">Your cookie choices</h2>
<p>We use a necessary cookie to remember your choices for 180 days. May we use Google Analytics to measure visits, enquiries and assessment activity, and remember your pet guide progress?</p>
<p class="cookieSmall">No form contents or assessment answers go to Analytics. <a href="/privacy/#pn-16">Cookie notice</a></p>
<div id="cookieOptions" hidden><p><b>Necessary · Always on</b><br>Your cookie decision and any request to turn off the pet guides.</p>
<label><input type="checkbox" id="statistics"><span><b>Google Analytics</b><br>Measure visits, engagement, enquiries and report activity.</span></label><br><label><input type="checkbox" id="rememberPets"><span><b>Pet personalisation</b><br>Remember stories, tips and dismissed activities until the tab closes.</span></label></div>
<div class="cookieActions"><button type="button" id="rejectOptional">Reject all</button><button type="button" id="acceptOptional">Accept all</button></div>
<button type="button" id="cookieManage">Customise</button>`;
document.body.append(box);
const get=id=>box.querySelector('#'+id);
let opener=null;
function signal(open){
 root.toggleAttribute('data-cookie-open',open);
 window.dispatchEvent(new Event('cookiepanel'));
}
function expand(active){
 get('cookieOptions').hidden=!active;
 get('cookieManage').textContent=active?'Save choices':'Customise';
 get('cookieManage').setAttribute('aria-expanded',String(active));
}
function open(button=null){
 opener=button;get('statistics').checked=analytics();get('rememberPets').checked=allowed();expand(!!button);
 box.hidden=false;signal(true);
 if(button)get('statistics').focus({preventScroll:true});
}
function close(){
 box.hidden=true;signal(false);opener?.focus({preventScroll:true});opener=null;
}
function save(yes,stats=yes){
 const decision='v2-'+Number(yes)+Number(stats);
 try{document.cookie=key+'='+decision+'; Path=/; Max-Age='+days*86400+'; SameSite=Lax'+(location.protocol==='https:'?'; Secure':'')}catch{}
 if(!yes||!allowed())erase();
 syncAnalytics();channel?.postMessage(1);
 close();
 const status=document.getElementById('global-toast');
 if(read()!==decision&&status){status.textContent='Browser settings prevented saving your choice. Check site permissions.';status.classList.add('is-visible');setTimeout(()=>status.classList.remove('is-visible'),4500)}
}
get('acceptOptional').onclick=()=>save(true);
get('rejectOptional').onclick=()=>save(false);
get('cookieManage').onclick=()=>{if(get('cookieOptions').hidden){expand(true);get('statistics').focus()}else save(get('rememberPets').checked,get('statistics').checked)};
get('cookieClose').onclick=close;
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!box.hidden)close()});
document.querySelectorAll('[data-cookie-settings]').forEach(b=>b.addEventListener('click',()=>open(b)));
window.addEventListener('pageshow',()=>{if(!allowed())erase()});
document.addEventListener('visibilitychange',()=>{if(!document.hidden&&!allowed())erase()});
if((!read()||read()==='v1-yes')&&location.hash!=='#pn-16')open();
if(location.hash==='#pn-16')requestAnimationFrame(()=>document.getElementById('pn-16')?.scrollIntoView());

// Only fixed event names and published routes. Never pass form objects or the
// document title (the print view can contain the company's name).
const container='GTM-MX3K2SW9';
const stream='G-QZXMWC01F7';
const metrics=new Set(['page_view','generate_lead','assessment_start','assessment_complete','report_print_request']);
const privacy={ad_storage:'denied',ad_user_data:'denied',ad_personalization:'denied'};
let loaded=false,active=false,lastPath='',channel;
function gtag(){window.dataLayer.push(arguments)}
function page(){
 const path=location.pathname;
 const article=document.getElementById('view-article')?.dataset.path;
 const safe=/^\/(?:assessment\/|resources\/|blog\/|privacy\/|terms\/|contact\/)?$/.test(path)||path===article?path:'/';
 return {page_location:location.origin+safe,page_title:safe==='/'?'DPDPA Compliance':safe,page_referrer:''};
}
function measure(name){
 if(!active||!analytics()||!metrics.has(name))return;
 const route=page();
 if(name==='page_view'){
  if(lastPath===route.page_location)return;
  lastPath=route.page_location;
  gtag('set',route);
 }
 gtag('event',name,{...route,send_to:stream});
}
window.dpdpMeasure=measure;
function syncAnalytics(){
 if(!allowed())erase();
 const enable=analytics()&&location.hostname==='dpdpa-compliance.com'&&location.protocol==='https:';
 window['ga-disable-'+stream]=!enable;
 if(!enable){
  if(active)gtag('consent','update',{...privacy,analytics_storage:'denied'});
  active=false;lastPath='';
  for(const k of ['_ga','_ga_QZXMWC01F7']){
   try{if(document.cookie.split(';').some(s=>s.trim().startsWith(k+'='))){
    for(const domain of ['', '; Domain=dpdpa-compliance.com'])document.cookie=k+'=; Path=/; Max-Age=0; Secure'+domain;
   }}catch{}
  }
  return;
 }
 if(active)return;
 active=true;
 if(!loaded){
  window.dataLayer=window.dataLayer||[];
  // Only bootstrap GTM after a stored analytics grant. No unconditional iframe.
  gtag('consent','default',{...privacy,analytics_storage:'granted'});
  gtag('set',{...page(),send_page_view:false,allow_google_signals:false,
   allow_ad_personalization_signals:false,cookie_expires:days*86400,cookie_update:false,
   cookie_flags:'SameSite=Lax;Secure',cookie_domain:'dpdpa-compliance.com'});
  loaded=true;
  window.dataLayer.push({'gtm.start':Date.now(),event:'gtm.js'});
  const tag=document.createElement('script');
  tag.async=true;tag.referrerPolicy='no-referrer';
  tag.src='https://www.googletagmanager.com/gtm.js?id='+container;
  document.head.append(tag);
 }else{
  gtag('consent','update',{...privacy,analytics_storage:'granted'});
 }
 measure('page_view');
}
try{channel=new BroadcastChannel('dpdp-preferences');channel.onmessage=syncAnalytics}catch{}
window.addEventListener('pageshow',syncAnalytics);
document.addEventListener('visibilitychange',syncAnalytics);
syncAnalytics();
