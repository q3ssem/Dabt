// MINDLAB VI — world shell guard (independent audit, defect 6).
// The shells of the three worlds (Athran, brain games, Seven Seas) are part of the boot generation, so
// they open offline even when the world's own pack was never downloaded; the rest of the world then
// fails to load and the page stays half-built. This module (also in the boot generation, loaded on its
// own so it runs even when the world's modules cannot) asks the worker whether the world's pack is
// complete on this device. If it is not and its files cannot be reached either, the page says so plainly
// and offers the download centre, a retry and the way home. Online, nothing changes: the world loads
// from the network as before. No player data is read or written.
const NAMES={athran:'أسرار أَثْرَان',brain:'ألعاب العقل',seas:'البحار السبعة'};

function ask(worker,message,timeout=4000){
 return new Promise(resolve=>{
  const c=new MessageChannel(),t=setTimeout(()=>{c.port1.close();resolve(null)},timeout);
  c.port1.onmessage=e=>{clearTimeout(t);c.port1.close();resolve(e.data??null)};
  try{worker.postMessage(message,[c.port2])}catch{clearTimeout(t);resolve(null)}
 });
}

async function reachable(url){
 try{const r=await fetch(url,{cache:'no-store',credentials:'same-origin'});return r.ok}catch{return false}
}

export function renderUnavailable(doc,group,scope){
 const app=new URL('03_APPLICATION/index.html',scope).href,name=NAMES[group]??'هذا العالم';
 const panel=doc.createElement('section');panel.className='mindlab-world-offline';panel.dir='rtl';panel.lang='ar';
 panel.setAttribute('role','alert');
 panel.style.cssText='position:fixed;inset:0;z-index:2147483000;overflow:auto;display:grid;place-items:center;padding:max(24px,env(safe-area-inset-top)) 20px max(24px,env(safe-area-inset-bottom));background:#f5f1e7;color:#2f2a22;font-family:Tajawal,system-ui,sans-serif;line-height:1.7;text-align:center';
 const box=doc.createElement('div');box.style.cssText='max-width:360px;display:grid;gap:14px';
 const h=doc.createElement('h1');h.style.cssText='margin:0;font-size:22px;line-height:1.4';h.textContent='هذا العالم غير محمّل للعب دون اتصال';
 const p=doc.createElement('p');p.style.cssText='margin:0;font-size:16px';
 p.textContent='لم تُنزَّل حزمة «'+name+'» على هذا الجهاز بعد، ولا يوجد اتصال بالإنترنت الآن. اتصل بالإنترنت لتلعب الآن، أو نزّل الحزمة من مركز التحميل لتعمل دون اتصال لاحقًا.';
 const actions=doc.createElement('div');actions.style.cssText='display:grid;gap:10px';
 const link=(text,href,primary)=>{const a=doc.createElement('a');a.href=href;a.textContent=text;a.style.cssText='display:flex;align-items:center;justify-content:center;min-height:48px;border-radius:12px;text-decoration:none;font-size:16px;font-weight:700;'+(primary?'background:#285e59;color:#fff9e6':'border:1px solid #b9a986;color:#174d49;background:#faf7ee');return a};
 const retry=doc.createElement('button');retry.dataset.g5Icon='retry';retry.type='button';retry.textContent='إعادة المحاولة';{const i=doc.createElement('img');i.src=new URL('./art/g5/W11_UI_RETRY_EMBLEM.webp',import.meta.url).href;i.alt='';i.width=28;i.height=28;i.style.cssText='vertical-align:middle;margin-inline-end:6px';retry.prepend(i)}
 retry.style.cssText='min-height:48px;border-radius:12px;border:1px solid #b9a986;background:#faf7ee;color:#174d49;font:inherit;font-size:16px';
 retry.addEventListener('click',()=>location.reload());
 actions.append(link('مركز التحميل',app+'#downloads',true),retry,link('العودة إلى MINDLAB VI',app+'#home',false));
 box.append(h,p,actions);panel.append(box);
 for(const el of doc.body?.children??[])if(el!==panel){el.setAttribute('inert','');el.setAttribute('aria-hidden','true')}
 doc.documentElement.dataset.worldOffline='missing';
 (doc.body??doc.documentElement).append(panel);
 return panel;
}

export async function guardWorld(group,{doc=document,nav=navigator}={}){
 const sw=nav.serviceWorker,worker=sw?.controller;if(!worker||!NAMES[group])return 'unmanaged';
 const reg=await sw.getRegistration().catch(()=>null),scope=reg?.scope??new URL('../../',import.meta.url).href;
 const st=await ask(worker,{type:'world-status',group});
 if(st?.status!=='ok')return 'unknown';
 if(st.complete)return 'ready';
 // Not downloaded: online the world loads from the network; only an unreachable file means it cannot run.
 if(st.probe&&await reachable(new URL(st.probe,scope).href))return 'online';
 if(doc.readyState==='loading')await new Promise(r=>doc.addEventListener('DOMContentLoaded',r,{once:true}));
 renderUnavailable(doc,group,scope);
 return 'unavailable';
}

const tag=typeof document!=='undefined'?document.querySelector('script[data-mindlab-world]'):null;
if(tag)guardWorld(tag.dataset.mindlabWorld).then(r=>{document.documentElement.dataset.worldGuard=r},()=>{});
