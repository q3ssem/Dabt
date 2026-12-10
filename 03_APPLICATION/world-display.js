// Shared display preferences for independent world CATALOGS, never scale runtime root or board geometry.
import {createSettings} from '../02_CORE/settings.js';
import {applyText} from '../02_CORE/text-settings.js';
import {cachedDisplay,createCatalogArrival} from './ui/efficiency.js';
const media=window.matchMedia?.('(prefers-reduced-motion: reduce)');
const apply=cachedDisplay((v,motion)=>{applyText(document,v.text);const d=document.documentElement.dataset;d.textSize=v.text.scale>1?'large':'normal';d.contrast=v.contrast;d.motion=motion});
function sync(){try{const s=createSettings({storage:window.localStorage});apply(s.get(),s.reducedMotion(media)?'reduce':'full')}catch{}}
sync();window.addEventListener('pageshow',sync);window.addEventListener('storage',e=>{if(e.key===null||e.key==='mindlab6:settings')sync()});media?.addEventListener?.('change',sync);

import {initFullDownload} from './ui/offline-library.js';
initFullDownload();


// Only the four public catalog documents participate, not the classic player.
const view=document.body?.dataset.crView;
const catalogSelector={landing:'main',brain:'main',sea:'#catalog',athran:'#list'}[view];
if(catalogSelector){
 const arrival=createCatalogArrival({
  reduced:()=>document.documentElement.dataset.motion==='reduce'||!!media?.matches,
  constrained:()=>Number.isFinite(navigator.deviceMemory)&&navigator.deviceMemory<=2
 });
 const enter=event=>{
  const nav=performance.getEntriesByType?.('navigation')?.[0];
  arrival.enter(document.querySelector(catalogSelector),{back:!!event?.persisted||nav?.type==='back_forward'});
 };
 enter();window.addEventListener('pageshow',event=>{if(event.persisted)enter(event)});
 window.addEventListener('pagehide',arrival.cancel);
 document.addEventListener('visibilitychange',()=>{if(document.hidden)arrival.cancel()});
}
