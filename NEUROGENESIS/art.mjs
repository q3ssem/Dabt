// Grand Final RC4 — NEUROGENESIS art layer. Art comes only from art/<game>/index.json, produced by
// TITAN/tools/import_ng_art.py from the SHA-256-verified packages (no invented or redrawn art).
// Art never changes rules, answers or scoring: it is chosen by the model's own ids, never by whether
// an item is a target (manifest rule), and the text labels stay for accessibility.
const loaded=new Map();
const url=(game,path)=>new URL(`./art/${game}/${path}`,import.meta.url).href;
export async function preloadArt(games){
 await Promise.all(games.map(async g=>{try{const r=await fetch(url(g,'index.json'));if(r.ok)loaded.set(g,await r.json())}catch{}}));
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
let flapTimer=null,flapFrame=0,flapGame=null;
const stopFlaps=()=>{if(flapTimer!==null)clearInterval(flapTimer);flapTimer=null};
export function flapCycle(game){
 if(flapGame!==game){stopFlaps();flapFrame=0;flapGame=game;}
 const frames=(loaded.get(game)?.assets??[]).filter(a=>a.role==='flap-frame').sort((a,b)=>a.index-b.index).map(a=>url(game,a.path));
 if(!frames.length)return;
 const paint=()=>{const flies=document.querySelectorAll('img.ng-fly');for(const f of flies){const src=frames[flapFrame];if(f.src!==src)f.src=src}return flies.length};
 if(document.hidden||reducedMotion()){stopFlaps();flapFrame=0;paint();return;}
 // Newly mounted insects always join the same phase, never a target-specific frame.
 if(!paint()||flapTimer!==null)return;
 flapTimer=setInterval(()=>{if(document.hidden||reducedMotion()){stopFlaps();flapFrame=0;paint();return}flapFrame=(flapFrame+1)%frames.length;if(!paint())stopFlaps()},110);
}
if(typeof document!=='undefined'){
 document.addEventListener('visibilitychange',()=>{if(document.hidden)stopFlaps();else if(flapGame)flapCycle(flapGame)});
 window.addEventListener('pagehide',stopFlaps);
 window.addEventListener('pageshow',()=>{if(flapGame)flapCycle(flapGame)});
 window.addEventListener('storage',e=>{if((e.key==='mindlab6:settings'||e.key===null)&&flapGame)flapCycle(flapGame)});
 window.matchMedia('(prefers-reduced-motion: reduce)').addEventListener?.('change',()=>{if(flapGame)flapCycle(flapGame)});
}
// Manifest metadata of an asset (e.g. its Arabic name), or null.
export const artMeta=(game,pred)=>find(game,pred);
