// R04.25 — central settings (TITAN). One versioned record through the Save Guard
// (R04.16): sound, music, effects, language, text, motion, hints, accessibility, display.
// Local data management lists and exports this app's own keys only and can erase a single
// named category after an explicit confirmation token; it never calls storage.clear().
import {createSaveGuard} from './save-guard.js';
import {normalizeText} from './text-settings.js';
import {LANGS} from './i18n.js';
export const SETTINGS_KEY='mindlab6:settings';
export const SETTINGS_VERSION=2;
export const DEFAULT_SETTINGS=Object.freeze({sound:false,music:false,effects:true,lang:'ar',text:normalizeText(),motion:'system',hints:'on',contrast:'normal',haptics:true});
const keys=Object.keys(DEFAULT_SETTINGS);
export function validSettings(x){
 return !!x&&keys.every(k=>Object.hasOwn(x,k))&&Object.keys(x).length===keys.length&&typeof x.sound==='boolean'&&typeof x.music==='boolean'&&typeof x.effects==='boolean'&&!!LANGS[x.lang]
  &&JSON.stringify(normalizeText(x.text))===JSON.stringify(x.text)&&['system','reduce','full'].includes(x.motion)&&['on','ask','off'].includes(x.hints)&&['normal','high'].includes(x.contrast)&&typeof x.haptics==='boolean';
}
export function createSettings({storage,now}){
 const guard=createSaveGuard({storage,now});
 guard.defineSchema('settings',{version:SETTINGS_VERSION,validate:validSettings});
 // v1 (pre-TITAN prototype): {muted:boolean, reduceMotion:boolean}
 guard.defineMigration('settings',1,2,old=>({...DEFAULT_SETTINGS,sound:old.muted===false,motion:old.reduceMotion?'reduce':'system',text:{...DEFAULT_SETTINGS.text}}));
 let current={...DEFAULT_SETTINGS,text:{...DEFAULT_SETTINGS.text}},status;
 const r=guard.read(SETTINGS_KEY,'settings');status=r.status;
 if(r.status==='ok'||r.status==='migrated')current=r.data;
 const listeners=new Set();
 return Object.freeze({
  status:()=>status,get:()=>JSON.parse(JSON.stringify(current)),
  update(patch){const next={...current,...patch,text:patch.text?normalizeText({...current.text,...patch.text}):current.text};if(!validSettings(next))return {status:'invalid'};const w=guard.write(SETTINGS_KEY,'settings',next);if(w.status!=='ok')return w;current=next;for(const f of listeners)try{f(this.get())}catch{}return {status:'ok'};},
  subscribe(f){listeners.add(f);return ()=>listeners.delete(f)},
  reducedMotion(media){return current.motion==='reduce'||current.motion==='system'&&!!media?.matches},
  localData(){const out=[];try{for(let i=0;i<storage.length;i++){const k=storage.key(i);if(k?.startsWith('mindlab6:'))out.push({key:k,bytes:(storage.getItem(k)??'').length*2})}}catch{}return out.sort((a,b)=>a.key<b.key?-1:1);},
  exportLocal(){return JSON.stringify({schemaVersion:1,exportedAt:new Date().toISOString(),entries:this.localData().map(({key})=>[key,storage.getItem(key)])});},
  // Category erase: only settings or caches of this app; progress and saves are never erased here.
  erase(category,confirmation){
   const allowed={settings:k=>k===SETTINGS_KEY,'package-pointers':k=>k.startsWith('mindlab6:package-pointer:')};
   if(!allowed[category])return {status:'refused',reason:'category not erasable here'};
   if(confirmation!=='ERASE:'+category)return {status:'refused',reason:'confirmation required'};
   const backup=this.exportLocal(),removed=[];
   for(const {key} of this.localData())if(allowed[category](key)){storage.removeItem(key);removed.push(key)}
   if(category==='settings')current={...DEFAULT_SETTINGS,text:{...DEFAULT_SETTINGS.text}};
   return {status:'erased',removed,backup};
  }
 });
}
