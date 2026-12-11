/* G3 capsule lifecycle: same-origin storage, separate document, bounded startup. */
(()=>{'use strict';
 const id=new URLSearchParams(location.search).get('game'), allowed=new Set(window.__ML_CLASSIC_IDS);
 const host=document.getElementById('capsule-host'),loading=document.getElementById('classic-loading'),retry=document.getElementById('classic-retry');
 const back=new URL('./index.html#family-classic',location.href);let frame=null,timer=null;
 const clear=()=>{clearTimeout(timer);timer=null;if(frame){try{frame.contentWindow?.mindlabClassicDispose?.()}catch{}frame.remove();frame=null}delete document.documentElement.dataset.classicReady};
 const OFFLINE='ملفات هذه اللعبة غير مكتملة على هذا الجهاز، ولا يوجد اتصال بالإنترنت الآن. اتصل بالإنترنت أو نزّل «ألعاب العقل» من مركز التحميل.';
 const centre=()=>{let a=document.getElementById('classic-downloads');if(!a){a=document.createElement('a');a.id='classic-downloads';a.href=new URL('../03_APPLICATION/index.html#downloads',location.href).href;a.textContent='مركز التحميل';loading.append(a)}return a};
 const fail=(message,offline=false)=>{clear();loading.hidden=false;loading.querySelector('h1').textContent=message;retry.hidden=!allowed.has(id);const a=document.getElementById('classic-downloads');if(offline)centre().hidden=false;else{if(a)a.hidden=true;refine(message)}};
 /* A failure that is not known to be offline: ask the worker whether the brain-games pack is complete here;
    if it is not and its files cannot be reached, the reason is the missing download, so say that. */
 const refine=message=>{const w=navigator.serviceWorker?.controller;if(!w)return;const c=new MessageChannel(),t=setTimeout(()=>c.port1.close(),4000);
  c.port1.onmessage=async e=>{clearTimeout(t);c.port1.close();const st=e.data;if(st?.status!=='ok'||st.complete||!st.probe)return;
   let ok=false;try{ok=(await fetch(new URL(st.probe,new URL('../',location.href)).href,{cache:'no-store'})).ok}catch{}
   if(!ok&&!frame&&loading.querySelector('h1').textContent===message){loading.querySelector('h1').textContent=OFFLINE;centre().hidden=false}};
  try{w.postMessage({type:'world-status',group:'brain'},[c.port2])}catch{clearTimeout(t)}};
 /* Final acceptance: the frame's own document tells at once whether the game can start. A refusal page
    from the worker (files of this game not on the device while offline) or a browser error page arrives
    as an ordinary load and never sends a message, so the player used to wait the whole startup bound
    under «جارٍ تجهيز اللعبة…». On load: not the capsule -> say why now; the capsule without its startup
    script -> the engine files are missing -> say so now. The startup bound stays for a capsule that hangs. */
 const offlineNow=()=>navigator.onLine===false;
 const settle=f=>{if(!frame||f!==frame||!timer)return;let d=null;try{d=f.contentDocument}catch{}
  if(d&&d.URL==='about:blank')return;const root=d?.documentElement;
  if(!root||!root.hasAttribute('data-ml-classic-direct')){const code=root?.dataset?.mindlabProblem;fail(code==='offline-missing'||offlineNow()?OFFLINE:'تعذر تحميل اللعبة. أعد المحاولة.',code==='offline-missing'||offlineNow());return}
  if(typeof f.contentWindow?.mindlabClassicDispose!=='function')fail(offlineNow()?OFFLINE:'تعذر تجهيز محرك اللعبة. أعد المحاولة.',offlineNow());};
 function start(){clear();if(!allowed.has(id)){fail('هذه اللعبة غير متاحة.');return}retry.hidden=true;loading.hidden=false;loading.querySelector('h1').textContent='جارٍ تجهيز اللعبة…';
  frame=document.createElement('iframe');frame.id='capsule';frame.title='اللعبة الكلاسيكية';frame.hidden=true;frame.allow='autoplay';frame.src=new URL('./classic-capsule.html?game='+encodeURIComponent(id),location.href).href;const f=frame;frame.addEventListener('load',()=>settle(f));host.append(frame);
  timer=setTimeout(()=>fail('تعذر تجهيز اللعبة. أعد المحاولة.'),20000);
 }
 addEventListener('message',e=>{if(e.origin!==location.origin||!frame||e.source!==frame.contentWindow||e.data?.game!==id)return;
  if(e.data.type==='mindlab-classic-ready'){clearTimeout(timer);timer=null;loading.hidden=true;frame.hidden=false;document.documentElement.dataset.classicReady=id}
  else if(e.data.type==='mindlab-classic-close'){clear();location.replace(back.href)}
  else if(e.data.type==='mindlab-classic-error')fail(offlineNow()?OFFLINE:'تعذر فتح اللعبة. أعد المحاولة.',offlineNow());
 });
 retry.onclick=start;addEventListener('pagehide',clear);addEventListener('pageshow',e=>{if(e.persisted)start()});start();
})();
