import {Host} from './02_CORE/host.js';
import {Registry} from './02_CORE/registry.js';
import {SaveStore} from './02_CORE/save.js';
import {Progress} from './02_CORE/progress.js';
import {PilotAudio} from './pilot-audio.mjs';
import {Scope} from './02_CORE/scope.js';
const status=document.querySelector('#status'), target=document.querySelector('#target');
const registry=new Registry(), audio=new PilotAudio(), scope=new Scope();
// Never read or write legacy keys or production VI keys.
const prefix='mindlab:legacy-rebirth-pilot:r01:';
const storage={getItem:k=>localStorage.getItem(prefix+k),setItem:(k,v)=>localStorage.setItem(prefix+k,v)};
const host=new Host(registry,{audio,save:new SaveStore(storage),progress:new Progress(storage,{namespace:'pilot'})});
audio.bindVisibility(document,scope);
const catalog=await fetch('./catalog.json').then(r=>{if(!r.ok)throw Error('catalog');return r.json()});
const menu=document.querySelector('#menu');
let generation=0, warmImages=[], warmController=null;
let warmStats={status:'idle',count:0,estimatedBytes:0};
async function warm(item, signal){
 const start=performance.now(),refs=[];
 const limit=12*1024*1024;
 if(item.decoded_estimate_bytes>limit)throw Error('تجاوز ميزانية الصور');
 warmImages=refs;warmStats={status:'loading',count:0,estimatedBytes:item.decoded_estimate_bytes};
 let timer;
 const cancelled=new Promise((_,reject)=>{
  if(signal.aborted){reject(Error('cancelled'));return}
  signal.addEventListener('abort',()=>reject(Error('cancelled')),{once:true});
  timer=setTimeout(()=>reject(Error('انتهت مهلة تجهيز الصور')),15000);
 });
 try{
  const load=async row=>{
   if(signal.aborted)throw Error('cancelled');
   const img=new Image();refs.push(img);img.src=new URL(row.path,document.baseURI).href;
   await img.decode();
   if(signal.aborted)throw Error('cancelled');
   if(img.naturalWidth!==row.width||img.naturalHeight!==row.height)throw Error('أبعاد صورة غير متوقعة');
  };
  // At most two decodes concurrently, selected puzzle only.
  for(let i=0;i<item.images.length;i+=2)await Promise.race([Promise.all(item.images.slice(i,i+2).map(load)),cancelled]);
  if(signal.aborted)throw Error('cancelled');
  warmStats={status:'ready',count:refs.length,estimatedBytes:item.decoded_estimate_bytes,ms:performance.now()-start};
 }finally{clearTimeout(timer)}
}
if(window.parent!==window){document.body.classList.add('embedded');document.querySelector('#close').textContent='الألغاز';}
function fit(){const z=Math.min(1,document.querySelector('#viewport').clientWidth/430);
const s=document.querySelector('#scaled');s.style.width=430*z+'px';s.style.height=932*z+'px';
target.style.transform='scale('+z+')';target.style.setProperty('--runtime-touch',Math.ceil(44/z)+'px');}
function close(){generation++;warmController?.abort();warmController=null;warmImages=[];warmStats={status:'idle',count:0,estimatedBytes:0};target.style.visibility='';delete document.body.dataset.playing;try{host.close();target.replaceChildren();status.textContent='اختر لغزًا.'}catch(e){status.textContent='تعذر إغلاق اللغز: '+e.message}}
for(const item of catalog){
 registry.register({id:item.id,version:item.version},()=>import('./'+item.entry));
 const b=document.createElement('button');b.textContent=item.title;menu.append(b);
 b.onclick=async()=>{close();const current=generation;status.textContent='جارٍ فتح '+item.title;
 try{const controller=new AbortController();warmController=controller;target.style.visibility='hidden';
 await warm(item,controller.signal);if(current!==generation)return;
 if(await host.open(item.id,target)&&current===generation){
 document.body.dataset.playing='true';fit();target.style.visibility='';status.textContent=item.title;
 }} 
 catch(e){if(current===generation){close();status.textContent='تعذر فتح اللغز: '+e.message}}};
}
document.querySelector('#close').onclick=close;
const sound=document.querySelector('#sound');
function soundLabel(){sound.textContent=audio.muted?'تشغيل الصوت':'كتم الصوت';sound.setAttribute('aria-pressed',String(!audio.muted))}
sound.onclick=async()=>{if(!audio.muted){audio.setMuted(true);soundLabel();return}
 const ready=audio.enable();soundLabel();
 if(!await ready&&!audio.muted){audio.setMuted(true);soundLabel();status.textContent='تعذر تفعيل الصوت؛ المس زر الصوت مجددًا.'}
};
scope.listen(window,'resize',fit);scope.listen(window,'pagehide',close);fit();
window.pilotDiagnostics=()=>({host:host.diagnostics(),status:host.status(),snapshot:host.snapshot(),audio:audio.diagnostics(),preload:{...warmStats,retained:warmImages.length}});
