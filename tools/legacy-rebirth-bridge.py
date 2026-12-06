#!/usr/bin/env python3
"""Generate a disposable legacy-shell pilot; never replace index.html."""
from pathlib import Path
ROOT=Path(__file__).resolve().parents[1]
base=ROOT/"index.html"
preview=ROOT/"legacy-rebirth-preview.html"
if preview.exists():
    raise SystemExit("preview already exists")
if not (ROOT/"legacy-rebirth/pilot/index.html").is_file():
    raise SystemExit("prepare the verified pilot first")
html=base.read_text(encoding="utf-8")
marker="</body>"
if html.count(marker)!=1:
    raise SystemExit("unexpected legacy shell")
entry="""<style>
#rebirth-entry{display:block;width:100%;padding:14px;margin:6px 0;border-radius:14px;border:1px solid #cfb98d;background:#f7f1e5;color:#49331f;text-align:center;font-weight:800;min-height:44px}
#rebirth-overlay{position:fixed;inset:0;z-index:2147483000;background:#f7f1e5;display:flex;flex-direction:column;padding-top:env(safe-area-inset-top,0px);padding-bottom:env(safe-area-inset-bottom,0px)}
#rebirth-overlay[hidden]{display:none!important}
#rebirth-close{min-height:44px;background:#1e6b5c;color:white;font-weight:700;border:0}
#rebirth-overlay iframe{flex:1;width:100%;min-height:0;border:0;background:#f7f1e5}
</style>
<script src="legacy-rebirth/entry.js"></script>
"""
preview.write_text(html.replace(marker,entry+marker),encoding="utf-8")
js="""(() => {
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
"""
(ROOT/"legacy-rebirth/entry.js").write_text(js,encoding="utf-8")
print("Generated isolated legacy preview; original index.html remains untouched.")
