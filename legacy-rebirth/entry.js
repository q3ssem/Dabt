(() => {
 'use strict';
 const home=document.getElementById('v-home');
 if(!home)return;
 const link=document.createElement('button');
 link.id='rebirth-entry';link.type='button';link.textContent='تجربة الألغاز المطوّرة';
 const overlay=document.createElement('section');overlay.id='rebirth-overlay';overlay.hidden=true;
 overlay.setAttribute('role','dialog');overlay.setAttribute('aria-modal','true');overlay.setAttribute('aria-label','تجربة الألغاز المطوّرة');
 const close=document.createElement('button');close.id='rebirth-close';close.textContent='العودة إلى مختبر العقل';
 overlay.append(close);document.body.append(overlay);
 let frame=null,previousOverflow='',previousInert=false;
 const app=document.getElementById('app');
 function dismiss(){
   if(!frame)return;
   try{frame.contentDocument?.getElementById('close')?.click()}catch{}
   frame.remove();frame=null;overlay.hidden=true;
   document.body.style.overflow=previousOverflow;if(app)app.inert=previousInert;link.focus();
 }
 close.onclick=dismiss;
 link.onclick=()=>{
   if(frame)return;
   previousOverflow=document.body.style.overflow;previousInert=!!app?.inert;
   if(app)app.inert=true;document.body.style.overflow='hidden';
   frame=document.createElement('iframe');frame.title='الألغاز المطوّرة';
   frame.src='legacy-rebirth/pilot/index.html';overlay.append(frame);overlay.hidden=false;close.focus();
 };
 const ensure=()=>{if(!home.contains(link))home.prepend(link)};
 new MutationObserver(ensure).observe(home,{childList:true});ensure();
 window.addEventListener('pagehide',dismiss);
 document.addEventListener('keydown',e=>{if(e.key==='Escape'&&frame)dismiss()});
})();
