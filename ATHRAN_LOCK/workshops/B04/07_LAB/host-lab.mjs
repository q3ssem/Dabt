import {stationArt} from '../03_SOURCE_CODE/station-art.mjs';
import stations from '../03_SOURCE_CODE/stations.mjs';
import {createHostLab,isolatedStorage,STATIONS} from './host-adapter.mjs';
import {AudioService} from './project-zero/audio.js';
import {Scope} from './project-zero/scope.js';
const target=document.querySelector('#target'),nav=document.querySelector('#nav'),status=document.querySelector('#status'),audioToggle=document.querySelector('#audio-toggle'),scope=new Scope(),audio=new AudioService();
audio.bindVisibility(document,scope);let storage;try{storage=isolatedStorage(window.localStorage)}catch{storage={getItem(){throw Error('storage unavailable')},setItem(){throw Error('storage unavailable')}}}
const lab=createHostLab({target,storage,audio,onStatus:s=>{status.textContent=s.error?'خطأ في المضيف: '+s.error:s.save==='failed'?'تعذر حفظ الحالة في المختبر':`استعادة: ${s.restore} · حفظ: ${s.save} · تقدم مختبري: ${s.progress.length}`;}});
const buttons=new Map();async function open(id){const ok=await lab.open(id);if(ok){for(const [key,button] of buttons){if(key===id)button.setAttribute('aria-current','true');else button.removeAttribute('aria-current');}}return ok;}
for(const [i,id] of STATIONS.entries()){const b=document.createElement('button'),img=document.createElement('img'),label=document.createElement('span');b.type='button';b.className='station-nav';const asset=stationArt(id);img.src=asset.url;img.alt='';img.draggable=false;label.textContent=String(i+10);b.setAttribute('aria-label',stations[id].title);b.append(img,label);buttons.set(id,b);scope.listen(b,'click',()=>open(id).catch(e=>status.textContent=String(e)));nav.append(b);}
scope.listen(audioToggle,'click',()=>{audio.setMuted(!audio.muted);audioToggle.textContent=audio.muted?'تشغيل الصوت':'كتم الصوت';audioToggle.setAttribute('aria-pressed',String(!audio.muted));});
scope.listen(window,'pagehide',()=>{lab.dispose();scope.dispose()},{once:true});open(STATIONS[0]).catch(e=>status.textContent=String(e));
