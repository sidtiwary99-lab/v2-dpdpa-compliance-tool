// Only v1 pet personalisation. Future tracking categories need a new decision.
const key='dpdp_choice',days=180,root=document.documentElement;
const sessionKeys=['dpdp-guide-tip','dpdp-story','dpdp-case','dpdp-quiet'];
function read(){
 try{
  const v=document.cookie.split(';').map(s=>s.trim()).find(s=>s.startsWith(key+'='))?.split('=')[1];
  return ['v1-yes','v1-no'].includes(v)?v:null;
 }catch{return null}
}
function erase(){for(const k of sessionKeys)try{sessionStorage.removeItem(k)}catch{}}
const allowed=()=>read()==='v1-yes';
window.dpdpChoices=Object.freeze({allowed});
if(!allowed())erase();
const box=document.createElement('aside');
box.id='cookiePanel';box.hidden=true;box.setAttribute('aria-labelledby','cookieTitle');
box.innerHTML=`<div class="cookieTop"><span>PRIVACY CONTROLS</span><button type="button" id="cookieClose" aria-label="Close cookie settings">×</button></div>
<h2 id="cookieTitle">Your cookie choices</h2>
<p>One necessary cookie remembers your choice for 180 days. May Pixel and Byte remember your story progress in this tab?</p>
<p class="cookieSmall">Analytics, recordings and advertising are off. <a href="/privacy/#pn-16">Cookie notice</a></p>
<div id="cookieOptions" hidden><p><b>Necessary · Always on</b><br>Your cookie decision and any request to turn off the pet guides.</p>
<label><input type="checkbox" id="rememberPets"><span><b>Pet personalisation</b><br>Remember stories, tips and dismissed activities until the tab closes.</span></label></div>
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
 opener=button;get('rememberPets').checked=allowed();expand(!!button);
 box.hidden=false;signal(true);
 if(button)get('rememberPets').focus({preventScroll:true});
}
function close(){
 box.hidden=true;signal(false);opener?.focus({preventScroll:true});opener=null;
}
function save(yes){
 const decision=yes?'v1-yes':'v1-no';
 try{document.cookie=key+'='+decision+'; Path=/; Max-Age='+days*86400+'; SameSite=Lax'+(location.protocol==='https:'?'; Secure':'')}catch{}
 if(!yes||!allowed())erase();
 close();
 const status=document.getElementById('global-toast');
 if(read()!==decision&&status){status.textContent='Browser settings prevented saving your choice. Check site permissions.';status.classList.add('is-visible');setTimeout(()=>status.classList.remove('is-visible'),4500)}
}
get('acceptOptional').onclick=()=>save(true);
get('rejectOptional').onclick=()=>save(false);
get('cookieManage').onclick=()=>{if(get('cookieOptions').hidden){expand(true);get('rememberPets').focus()}else save(get('rememberPets').checked)};
get('cookieClose').onclick=close;
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!box.hidden)close()});
document.querySelectorAll('[data-cookie-settings]').forEach(b=>b.addEventListener('click',()=>open(b)));
window.addEventListener('pageshow',()=>{if(!allowed())erase()});
document.addEventListener('visibilitychange',()=>{if(!document.hidden&&!allowed())erase()});
if(!read()&&location.hash!=='#pn-16')open();
if(location.hash==='#pn-16')requestAnimationFrame(()=>document.getElementById('pn-16')?.scrollIntoView());
