/* G3 capsule lifecycle: same-origin storage, separate document, bounded startup. */
(()=>{'use strict';
 const id=new URLSearchParams(location.search).get('game'), allowed=new Set([...window.__ML_CLASSIC_IDS,'tol']);
 const host=document.getElementById('capsule-host'),loading=document.getElementById('classic-loading'),retry=document.getElementById('classic-retry');
 const back=new URL('./index.html#family-classic',location.href);let frame=null,timer=null;
 const clear=()=>{clearTimeout(timer);timer=null;if(frame){try{frame.contentWindow?.mindlabClassicDispose?.()}catch{}frame.remove();frame=null}delete document.documentElement.dataset.classicReady};
 const fail=message=>{clear();loading.hidden=false;loading.querySelector('h1').textContent=message;retry.hidden=!allowed.has(id)};
 function start(){clear();if(!allowed.has(id)){fail('هذه اللعبة غير متاحة.');return}retry.hidden=true;loading.hidden=false;loading.querySelector('h1').textContent='جارٍ تجهيز اللعبة…';
  frame=document.createElement('iframe');frame.id='capsule';frame.title='اللعبة الكلاسيكية';frame.hidden=true;frame.allow='autoplay';frame.src=new URL('./classic-capsule.html?game='+encodeURIComponent(id),location.href).href;host.append(frame);
  timer=setTimeout(()=>fail('تعذر تجهيز اللعبة. أعد المحاولة.'),20000);
 }
 addEventListener('message',e=>{if(e.origin!==location.origin||!frame||e.source!==frame.contentWindow||e.data?.game!==id)return;
  if(e.data.type==='mindlab-classic-ready'){clearTimeout(timer);timer=null;loading.hidden=true;frame.hidden=false;document.documentElement.dataset.classicReady=id}
  else if(e.data.type==='mindlab-classic-close'){clear();location.replace(back.href)}
  else if(e.data.type==='mindlab-classic-error')fail('تعذر فتح اللعبة. أعد المحاولة.');
 });
 retry.onclick=start;addEventListener('pagehide',clear);addEventListener('pageshow',e=>{if(e.persisted)start()});start();
})();
