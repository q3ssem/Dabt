// R04.14/R04.09 — MindLab 6 service worker (Grand Final RC3).
// Network-first for every same-origin GET: online players always get current files (the
// verified importer still checks every engine byte). Each successful response is kept in a
// versioned cache so content already opened works offline. Nothing is claimed offline that was
// never fetched; player data (localStorage) is never touched. Only this app's own caches are
// removed on upgrade.
// R04.18 update cleanup: on activate, content already opened (puzzle/brain/seas files) is carried
// into the new cache only where the new cache has no entry for it, then the old caches are
// deleted. App files outside content folders are never carried: install re-fetched them fresh. Engine code that changed
// is still rejected by the verified importer, so a stale copy can never run.
const VERSION='mindlab6-sw-crystal-r06-1';
const SHELL=["./","./index.html","./03_APPLICATION/index.html","./03_APPLICATION/app.js","./03_APPLICATION/style.css","./03_APPLICATION/shell-polish.css","./03_APPLICATION/ui/tokens.css","./03_APPLICATION/ui/components.css","./03_APPLICATION/ui/crystal.css","./03_APPLICATION/ui/components.js","./03_APPLICATION/ui/icons.js","./03_APPLICATION/ui/efficiency.js","./03_APPLICATION/titan-integration.js","./03_APPLICATION/library-sound.js","./03_APPLICATION/world-display.js","./03_APPLICATION/restore-transaction.js","./03_APPLICATION/restore-gate.js","./03_APPLICATION/navigation.js","./03_APPLICATION/presentation.js","./03_APPLICATION/i18n-catalog.js","./03_APPLICATION/content/routes.json","./03_APPLICATION/content/presentation.json","./02_CORE/settings.js","./02_CORE/text-settings.js","./02_CORE/i18n.js","./02_CORE/player-experience.js","./02_CORE/self-check.js","./02_CORE/backup.js","./02_CORE/save-guard.js","./02_CORE/verified-import.js","./02_CORE/registry.js","./02_CORE/host.js","./02_CORE/scope.js","./02_CORE/audio.js","./02_CORE/save.js","./02_CORE/station-context.js","./02_CORE/progress.js","./04_PUZZLES/PUZZLE_REGISTRY.json","./04_PUZZLES/PACKAGE_MANIFESTS.json","./04_PUZZLES/dragonwar1/register.mjs","./NEUROGENESIS/results.mjs","./NEUROGENESIS/index.html","./ATHRAN/regenesis/index.html","./ATHRAN/regenesis/app.mjs","./SEVEN_SEAS/07_LAB/seven-seas-host/index.html","./SEVEN_SEAS/07_LAB/seven-seas-host/lab.js"];
const CARRY=/\/(04_PUZZLES|NEUROGENESIS|SEVEN_SEAS|ATHRAN)\//;
// Install (online by definition): fetch the shell, and RE-FETCH fresh every app file the player
// already had in an older cache (code/styles outside content folders), so offline after an
// update never mixes old app code with the new version.
self.addEventListener('install',e=>{e.waitUntil((async()=>{
 const c=await caches.open(VERSION),required=new Set(SHELL.map(u=>new URL(u,location).href)),urls=new Set(required);
 for(const k of await caches.keys())if(k.startsWith('mindlab6-sw-')&&k!==VERSION)for(const r of await (await caches.open(k)).keys())if(!CARRY.test(new URL(r.url).pathname))urls.add(r.url);
 // Fail installation if any required dependency is missing; the prior active worker stays usable.
 await Promise.all([...required].map(u=>c.add(new Request(u,{cache:'reload'}))));
 await Promise.all([...urls].filter(u=>!required.has(u)).map(u=>c.add(new Request(u,{cache:'reload'})).catch(()=>null)));
 await self.skipWaiting();
})())});
self.addEventListener('activate',e=>{e.waitUntil((async()=>{
 const next=await caches.open(VERSION);
 for(const k of await caches.keys()){
  if(!k.startsWith('mindlab6-sw-')||k===VERSION)continue;
  const old=await caches.open(k);
  for(const req of await old.keys())if(CARRY.test(new URL(req.url).pathname)&&!(await next.match(req))){const res=await old.match(req);if(res)await next.put(req,res)}
  await caches.delete(k);
 }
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
