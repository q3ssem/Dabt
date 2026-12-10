// Shared display preferences for independent world CATALOGS, never scale runtime root or board geometry.
import {createSettings} from '../02_CORE/settings.js';
import {applyText} from '../02_CORE/text-settings.js';
import {cachedDisplay} from './ui/efficiency.js';
const media=window.matchMedia?.('(prefers-reduced-motion: reduce)');
const apply=cachedDisplay((v,motion)=>{applyText(document,v.text);const d=document.documentElement.dataset;d.textSize=v.text.scale>1?'large':'normal';d.contrast=v.contrast;d.motion=motion});
function sync(){try{const s=createSettings({storage:window.localStorage});apply(s.get(),s.reducedMotion(media)?'reduce':'full')}catch{}}
sync();window.addEventListener('pageshow',sync);window.addEventListener('storage',e=>{if(e.key===null||e.key==='mindlab6:settings')sync()});media?.addEventListener?.('change',sync);

import {initFullDownload} from './ui/offline-library.js';
initFullDownload();
