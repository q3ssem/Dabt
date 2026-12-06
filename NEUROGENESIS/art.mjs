// Grand Final RC4 — NEUROGENESIS art layer. Art comes only from art/<game>/index.json, produced by
// TITAN/tools/import_ng_art.py from the SHA-256-verified packages (no invented or redrawn art).
// Art never changes rules, answers or scoring: it is chosen by the model's own ids, never by whether
// an item is a target (manifest rule), and the text labels stay for accessibility.
const loaded=new Map();
const url=(game,path)=>new URL(`./art/${game}/${path}`,import.meta.url).href;
export async function preloadArt(games){
 const abort=new AbortController();const deadline=setTimeout(()=>abort.abort(),8000);
 try{await Promise.all(games.map(async g=>{try{const r=await fetch(url(g,'index.json'),{signal:abort.signal});if(r.ok){const index=await r.json();if(Array.isArray(index.assets)&&!abort.signal.aborted)loaded.set(g,index)}}catch{}}))}finally{clearTimeout(deadline)}
}
// The initial round must not mix old glyphs with late-loaded art.
// Hosts create the logical round synchronously while this gate is active, so lifecycle
// handlers always have a round to pause/void. Only rendering waits; no stimulus/timer
// starts before metadata readiness. The gate must never create or replace a round.
export async function initialArtGate(root,ready){
 const controls=[...document.querySelectorAll('.setup select,.setup button')];
 const priorDisabled=controls.map(c=>c.disabled);controls.forEach(c=>c.disabled=true);root.setAttribute('aria-busy','true');
 const msg=document.createElement('p');msg.textContent='تهيئة لوحة اللعب…';msg.setAttribute('role','status');root.replaceChildren(msg);
 try{await ready}finally{root.removeAttribute('aria-busy');controls.forEach((c,i)=>c.disabled=priorDisabled[i])}
}
const find=(game,pred)=>loaded.get(game)?.assets.find(pred)??null;
// Board art behind the round's play surface (role 'board'; first one when a game has two).
export function decorate(root,game){
 const a=find(game,x=>x.role==='board')??find(game,x=>x.role==='cabinet');
 root.classList.toggle('has-art',!!a);
 if(a)root.style.setProperty('--ng-board',`url("${url(game,a.path)}")`);else root.style.removeProperty('--ng-board');
}
// A model item's picture, by the research model id it already uses (e.g. NG03 objects 0–15).
export function itemArt(game,modelId,role){
 const a=find(game,x=>x.role===role&&x.researchModelId===modelId);
 if(!a)return null;
 const img=document.createElement('img');img.src=url(game,a.path);img.alt='';img.decoding='async';img.className='ng-art';img.width=a.size[0];img.height=a.size[1];
 return img;
}
export const hasArt=game=>loaded.has(game);
// Generic: picture of the manifest asset matching pred (model-keyed fields only), or null.
export function artImg(game,pred,cls='ng-art'){
 const a=find(game,pred);if(!a)return null;
 const img=document.createElement('img');img.src=url(game,a.path);img.alt='';img.decoding='async';img.className=cls;img.width=a.size[0];img.height=a.size[1];return img;
}
// Prepend art to an element; the element keeps its text label (accessibility, research values).
export function withArt(node,img){if(node&&img)node.prepend(img);return node}
// Pick a specific asset by role + predicate, as URL (for boards chosen by round size etc.).
export function artUrl(game,pred){const a=find(game,pred);return a?url(game,a.path):null}
export function setBoard(root,game,pred){const u=artUrl(game,pred);if(u){root.classList.add('has-art');root.style.setProperty('--ng-board',`url("${u}")`)}}
// Reduced motion: the app setting (mindlab6:settings motion = reduce|full|system) or the OS preference.
export function reducedMotion(){let m='system';try{m=/"motion":"(reduce|full|system)"/.exec(localStorage.getItem('mindlab6:settings')||'')?.[1]??'system'}catch{}return m==='reduce'||m==='system'&&matchMedia('(prefers-reduced-motion: reduce)').matches}
// NG21: one shared wing-flap cycle for every butterfly on screen (manifest: one butterfly, one
// shared animation). Purely visual; never depends on which butterfly is a target. Stops itself
// when no butterfly remains; frozen on frame 0 under reduced motion.
let flapTimer=null,flapFrame=0;
export function flapCycle(game){
 const frames=(loaded.get(game)?.assets??[]).filter(a=>a.role==='flap-frame').sort((a,b)=>a.index-b.index).map(a=>url(game,a.path));
 if(!frames.length||flapTimer!==null||reducedMotion())return;
 flapTimer=setInterval(()=>{const flies=document.querySelectorAll('img.ng-fly');if(!flies.length){clearInterval(flapTimer);flapTimer=null;return}flapFrame=(flapFrame+1)%frames.length;for(const f of flies)f.src=frames[flapFrame]},110);
}
// Manifest metadata of an asset (e.g. its Arabic name), or null.
export const artMeta=(game,pred)=>find(game,pred);
