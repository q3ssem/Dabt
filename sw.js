// R04.14/R04.09 — MindLab 6 service worker (Grand Final RC3).
// Network-first for every same-origin GET: online players always get current files (the
// verified importer still checks every engine byte). Each successful response is kept in a
// versioned cache so content already opened works offline. Nothing is claimed offline that was
// never fetched; player data (localStorage) is never touched. Only this app's own caches are
// removed on upgrade.
// R02: verify or refresh cached runtime resources before activation; preserve the old worker on failure.
const VERSION='mindlab6-sw-crystal-ii-r04-1-material-audio-r02';
const SHELL=["./03_APPLICATION/ui/stage-gate.js","./03_APPLICATION/ui/choice-controls.js","./03_APPLICATION/ui/stage-policy.js","./03_APPLICATION/ui/completion.js","./03_APPLICATION/ui/polish-sound.js","./02_CORE/tone.js","./manifest.webmanifest","./03_APPLICATION/ui/app-icon.svg","./03_APPLICATION/ui/runtime-fit.js","./","./index.html","./03_APPLICATION/index.html","./03_APPLICATION/app.js","./03_APPLICATION/style.css","./03_APPLICATION/shell-polish.css","./03_APPLICATION/ui/tokens.css","./03_APPLICATION/ui/components.css","./03_APPLICATION/ui/crystal.css","./03_APPLICATION/ui/components.js","./03_APPLICATION/ui/icons.js","./03_APPLICATION/ui/efficiency.js","./03_APPLICATION/titan-integration.js","./03_APPLICATION/library-sound.js","./03_APPLICATION/world-display.js","./03_APPLICATION/restore-transaction.js","./03_APPLICATION/restore-gate.js","./03_APPLICATION/navigation.js","./03_APPLICATION/presentation.js","./03_APPLICATION/i18n-catalog.js","./03_APPLICATION/content/routes.json","./03_APPLICATION/content/presentation.json","./02_CORE/settings.js","./02_CORE/text-settings.js","./02_CORE/i18n.js","./02_CORE/player-experience.js","./02_CORE/self-check.js","./02_CORE/backup.js","./02_CORE/save-guard.js","./02_CORE/verified-import.js","./02_CORE/registry.js","./02_CORE/host.js","./02_CORE/scope.js","./02_CORE/audio.js","./02_CORE/save.js","./02_CORE/station-context.js","./02_CORE/progress.js","./04_PUZZLES/PUZZLE_REGISTRY.json","./04_PUZZLES/PACKAGE_MANIFESTS.json","./04_PUZZLES/dragonwar1/register.mjs","./NEUROGENESIS/results.mjs","./NEUROGENESIS/index.html","./ATHRAN/regenesis/index.html","./ATHRAN/regenesis/app.mjs","./SEVEN_SEAS/07_LAB/seven-seas-host/index.html","./SEVEN_SEAS/07_LAB/seven-seas-host/lab.js","./03_APPLICATION/ui/stage-strip.js"];
// Upgrade must not carry stale code or art into a new manifest generation.
const ownURL=u=>new URL(u,location).origin===location.origin;
const hash=async response=>{const bytes=await response.clone().arrayBuffer();return {bytes:bytes.byteLength,sha256:Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',bytes)),x=>x.toString(16).padStart(2,'0')).join('')}};
async function matches(response,expected){if(!response?.ok||!expected)return false;const actual=await hash(response);return actual.bytes===expected.bytes&&actual.sha256===expected.sha256}
async function limited(items,fn){let i=0;await Promise.all(Array.from({length:Math.min(4,items.length)},async()=>{for(;;){const n=i++;if(n>=items.length)return;await fn(items[n])}}))}
self.addEventListener('install',e=>{e.waitUntil((async()=>{
 const c=await caches.open(VERSION),required=new Set(SHELL.map(u=>new URL(u,location).href));
 // Reinstall from a clean target cache; never touch the previous active generation on failure.
 try{
  for(const req of await c.keys())await c.delete(req);
  await limited([...required],u=>c.add(new Request(u,{cache:'reload'})));
  const manifestURL=new URL('./04_PUZZLES/PACKAGE_MANIFESTS.json',location).href;
  const registry=await (await c.match(manifestURL)).json();
  if(!Array.isArray(registry.packages)||registry.packages.length!==registry.count||registry.count!==85)throw Error('invalid package inventory');
  const expected=new Map();
  for(const p of registry.packages)for(const f of [...(p.code??[]),...(p.assets??[])]){
   if(typeof f.path!=='string'||!Number.isSafeInteger(f.bytes)||!(/^[a-f0-9]{64}$/.test(f.sha256)))throw Error('invalid manifest member');
   const url=new URL('./'+f.path,location).href,prev=expected.get(url);
   if(prev&&(prev.sha256!==f.sha256||prev.bytes!==f.bytes))throw Error('conflicting package manifest');
   expected.set(url,f);
  }
  const previous=new Map();
  for(const k of await caches.keys())if(k.startsWith('mindlab6-sw-')&&k!==VERSION){
   const cache=await caches.open(k);
   for(const req of await cache.keys())if(ownURL(req.url)&&req.method==='GET'&&!required.has(req.url))previous.set(req.url,{cache,req});
  }
  await limited([...previous.values()],async({cache,req})=>{
   const u=new URL(req.url),entry=expected.get(u.origin+u.pathname);
   const cached=entry?await cache.match(req):null;
   // Reuse only bytes that match the new authoritative manifest.
   if(entry&&await matches(cached,entry)){await c.put(req,cached);return}
   if(u.pathname.includes('/04_PUZZLES/dragonwar1/055/'))return;
   const fresh=await fetch(new Request(req,{cache:'reload'}));
   // Retired, unlisted resources must not be carried; known package paths are mandatory.
   if(!fresh.ok){if(!entry&&[404,410].includes(fresh.status))return;throw Error('cached runtime refresh failed')}
   if(entry&&!await matches(fresh,entry))throw Error('updated package integrity failed');
   await c.put(req,fresh);
  });
  await self.skipWaiting();
 }catch(error){await caches.delete(VERSION);throw error}
})())});
self.addEventListener('activate',e=>{e.waitUntil((async()=>{
 // New generation has already refreshed or verified prior content. Never copy stale bytes here.
 for(const k of await caches.keys())if(k.startsWith('mindlab6-sw-')&&k!==VERSION)await caches.delete(k);
 await self.clients.claim();
})())});
self.addEventListener('fetch',e=>{
 const r=e.request,u=new URL(r.url);
 if(r.method!=='GET'||u.origin!==location.origin)return;
 e.respondWith((async()=>{
  const cache=await caches.open(VERSION);
  try{const res=await fetch(r);if(res.ok&&res.type==='basic')await cache.put(r,res.clone()).catch(()=>{});return res}
  catch(err){const hit=await cache.match(r,{ignoreSearch:u.pathname.endsWith('.html')});if(hit)return hit;throw err}
 })());
});
self.addEventListener('message',e=>{if(e.data?.type==='prefetch'&&Array.isArray(e.data.urls))e.waitUntil(caches.open(VERSION).then(c=>Promise.all(e.data.urls.slice(0,60).map(u=>fetch(u).then(res=>res.ok&&c.put(u,res)).catch(()=>null)))))});
