// MINDLAB VI — G1 ATOMIC UPDATE, page side.
//
// Policy (owner decision): updates apply silently at a safe point and never during a play session.
//  * Safe points: cold start, the app moving to the background on a non-play screen, or the
//    settings button «تحديث الآن». A play session is never interrupted.
//  * A window opened by a pre-G1 worker (the previous release) finishes the upgrade before anything
//    can be opened, so old manifests and new code are never combined.
//  * Every window tells the worker whether it is in a play session, so activation requested by one
//    window (Safari or the installed app) never breaks another window's session.
// The worker is the authority: activation is refused while another window plays.
const HANDSHAKE='__mindlab_internal__/generation';

export function createGenerationClient({win=window,isSafe=()=>true,onChange=()=>{}}={}){
 const doc=win.document,sw=win.navigator.serviceWorker;
 const status={mode:'starting',worker:null,client:null,updateReady:false,blocked:0,lastError:null};
 let reg=null,applying=null,overlay=null;
 const trace=[];const mark=s=>{trace.push([Math.round(win.performance.now()),s]);if(trace.length>40)trace.shift()};
 const emit=()=>{try{onChange({...status})}catch{}};
 const short=id=>typeof id==='string'?id.slice(0,12):null;

 function request(target,message,timeout=15000){
  return new Promise(resolve=>{
   const c=new MessageChannel(),t=win.setTimeout(()=>{c.port1.close();resolve({status:'timeout'})},timeout);
   c.port1.onmessage=e=>{win.clearTimeout(t);c.port1.close();resolve(e.data??{status:'unavailable'})};
   try{target.postMessage(message,[c.port2])}catch{win.clearTimeout(t);resolve({status:'unavailable'})}
  });
 }
 async function handshake(){
  if(!sw?.controller)return {mode:'uncontrolled'};
  const controller=sw.controller;
  const direct=await request(controller,{type:'generation-status'},1500);
  if(controller!==sw.controller)return {mode:'unreachable'};
  if(direct.schemaVersion===1&&typeof direct.worker==='string')
   return {mode:'generation',worker:direct.worker,client:direct.client};
  // Workers published before generation-status still use the HTTP probe.
  if(win.navigator.onLine===false)return {mode:'unreachable'};
  try{
   const ac=new AbortController(),t=win.setTimeout(()=>ac.abort(),5000);
   const r=await win.fetch(new URL(HANDSHAKE,reg?.scope??new URL('../',win.location.href)).href,{cache:'no-store',credentials:'same-origin',signal:ac.signal}).finally(()=>win.clearTimeout(t));
   const j=r.ok?await r.json():null;
   if(j?.schemaVersion===1&&typeof j.worker==='string')return {mode:'generation',worker:j.worker,client:j.client};
   // Only the previous release's worker answers this address with 404.
   if(r.status===404)return {mode:'legacy'};
  }catch{}
  // No answer (WebKit offline requests can fail before reaching the worker): never start a migration
  // on a guess; the window keeps running on the generation that served it.
  return {mode:'unreachable'};
 }
 function waitInstalled(timeout){
  return new Promise(resolve=>{
   if(reg.waiting)return resolve(reg.waiting);
   const t=win.setTimeout(()=>resolve(reg.waiting??null),timeout);
   const watch=w=>{if(!w)return;const f=()=>{if(w.state==='installed'){win.clearTimeout(t);resolve(w)}else if(w.state==='redundant'&&!reg.installing){win.clearTimeout(t);resolve(reg.waiting??null)}};w.addEventListener('statechange',f);f()};
   watch(reg.installing);reg.addEventListener('updatefound',()=>watch(reg.installing));
  });
 }
 function activated(worker,timeout){
  return new Promise(resolve=>{
   if(!worker||worker.state==='activated')return resolve(true);
   const t=win.setTimeout(()=>resolve(false),timeout);
   worker.addEventListener('statechange',()=>{if(worker.state==='activated'||worker.state==='redundant'){win.clearTimeout(t);resolve(worker.state==='activated')}});
  });
 }
 function waitController(timeout){
  return new Promise(resolve=>{const t=win.setTimeout(()=>resolve(false),timeout);sw.addEventListener('controllerchange',()=>{win.clearTimeout(t);resolve(true)},{once:true})});
 }
 // Ask the waiting generation to take over, then reload this window into it.
 function apply(reason){
  if(applying)return applying;
  return applying=(async()=>{
   const w=reg?.waiting;mark('apply:'+reason+':'+(w?w.state:'none'));if(!w)return {status:'none'};
   // Chromium defers an activation requested while the previous worker is still busy (for example with
   // this page's own loads) and does not always retry once it becomes idle. The request is therefore
   // repeated until the new worker takes control; the window reloads only after that, so no navigation
   // ever waits on a pending activation.
   const changed=waitController(120000);let res={status:'timeout'},tries=0,done=false;changed.then(()=>{done=true});
   while(!done&&tries<48&&reg.waiting===w){
    res=await request(w,{type:'generation-activate',reason});tries++;if(tries<=3||tries%10===0)mark('try'+tries+':'+res.status);
    if(res.status!=='activating')break;
    await Promise.race([changed,new Promise(r=>win.setTimeout(r,2500))]);
   }
   mark('reply:'+res.status+':'+tries);
   if(done||(res.status==='activating'&&await Promise.race([changed,new Promise(r=>win.setTimeout(()=>r(false),2500))]))){
    mark('changed');
    mark('activated:'+await activated(sw.controller??reg.active,15000));
    win.location.reload();return {status:'activating'};
   }
   status.blocked=res.status==='blocked'?res.windows??1:0;status.lastError=res.status==='blocked'?null:res.status;emit();
   return res;
  })().finally(()=>{applying=null});
 }
 function onWaiting(){
  if(!reg?.waiting)return;
  status.updateReady=true;emit();
  if(doc.hidden&&isSafe('background'))apply('background');
 }
 function showOverlay(){
  if(overlay||!doc.body)return;
  overlay=doc.createElement('div');overlay.className='cr-generation-overlay';overlay.setAttribute('role','status');
  overlay.style.cssText='position:fixed;inset:0;z-index:2147483000;display:grid;place-items:center;background:var(--cr-surface,#101418);color:var(--cr-text,#f2efe6);font:inherit;text-align:center;padding:2rem';
  overlay.textContent='يجري إكمال تحديث التطبيق…';doc.body.append(overlay);
 }
 const hideOverlay=()=>{overlay?.remove();overlay=null};

 async function start(){
  if(!sw||win.location.protocol==='file:'){status.mode='unsupported';emit();return status}
  try{reg=await sw.register(new URL('../sw.js',win.location.href).href,{scope:new URL('../',win.location.href).href})}
  catch(error){status.mode='unregistered';status.lastError='registration-'+(error?.name??'unavailable');emit();return status}
  mark('registered');Object.assign(status,await handshake());mark('handshake:'+status.mode);emit();
  if(status.mode==='legacy'){
   // This window runs new code under the previous release's worker: finish the upgrade first.
   showOverlay();
   // Only look for the new generation if none is waiting: an update job running concurrently with the
   // activation request keeps Chromium from activating the waiting worker.
   if(!reg.waiting&&win.navigator.onLine!==false)reg.update().catch(()=>{});
   mark('legacy:wait');const w=await waitInstalled(120000);mark('legacy:installed:'+!!w);
   if(w){const res=await apply('legacy-boot');if(res.status==='activating')return status}
   hideOverlay();status.lastError='legacy-upgrade-pending';emit();
   return status;
  }
  reg.addEventListener('updatefound',()=>{const w=reg.installing;w?.addEventListener('statechange',()=>{if(w.state==='installed')onWaiting()})});
  // Cold start is a safe point: an already-installed generation is applied before anything opens.
  if(reg.waiting&&isSafe('boot')){status.updateReady=true;emit();const res=await apply('boot');if(res.status==='activating')return status}
  else if(reg.waiting)onWaiting();
  if(win.navigator.onLine!==false)reg.update().catch(()=>{});
  doc.addEventListener('visibilitychange',()=>{if(doc.hidden&&reg?.waiting&&isSafe('background'))apply('background')});
  return status;
 }
 function setPlaying(playing){
  try{sw?.controller?.postMessage({type:'client-state',state:playing?'play':'safe'})}catch{}
 }
 async function diagnostics(){
  // Engineering evidence only: versions, cache counts, window counts and recent classified open
  // failures. No player progress, settings, names or page addresses.
  const worker=sw?.controller?await request(sw.controller,{type:'generation-diagnostics'},8000):{status:'uncontrolled'};
  const waiting=reg?.waiting?await request(reg.waiting,{type:'generation-diagnostics'},8000):null;
  let estimate=null;try{const s=await win.navigator.storage?.estimate?.();if(s)estimate={usage:s.usage,quota:s.quota}}catch{}
  return {schemaVersion:1,kind:'mindlab6-generation-diagnostics',at:new Date().toISOString(),
   page:{mode:status.mode,client:short(status.client),worker:short(status.worker),updateReady:status.updateReady,blocked:status.blocked,lastError:status.lastError,online:win.navigator.onLine,standalone:!!(win.matchMedia?.('(display-mode: standalone)').matches||win.navigator.standalone)},
   engine:/AppleWebKit/.test(win.navigator.userAgent)&&!/Chrome|Chromium|CriOS/.test(win.navigator.userAgent)?'webkit':/Chrome|Chromium|CriOS/.test(win.navigator.userAgent)?'chromium':'other',
   worker,waiting,storage:estimate,openFailures:win.mindlabLiquidDiagnostics?.openFailures?.()??[]};
 }
 // Read-only view for diagnostics and automated acceptance (no player data).
 try{Object.defineProperty(win,'mindlabGeneration',{value:Object.freeze({status:()=>({...status,trace:trace.slice()})}),configurable:true})}catch{}
 // G1.7: scoped emergency recovery — re-verify and refill this generation's files, then reload.
 async function repair(){
  const w=sw?.controller;if(!w)return {status:'uncontrolled'};
  const res=await request(w,{type:'generation-repair'},180000);mark('repair:'+res.status);
  if(res.status==='ok')win.location.reload();
  return res;
 }
 return {start,apply:reason=>apply(reason??'user'),setPlaying,diagnostics,repair,status:()=>({...status}),hideOverlay};
}
