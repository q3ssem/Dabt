// R04.14/R04.09 — MindLab 6 service worker (Grand Final RC3).
// Network-first for every same-origin GET: online players always get current files (the
// verified importer still checks every engine byte). Each successful response is kept in a
// versioned cache so content already opened works offline. Nothing is claimed offline that was
// never fetched; player data (localStorage) is never touched. Only this app's own caches are
// removed on upgrade.
const VERSION='mindlab6-sw-rc3-v1';
const SHELL=['./','./index.html','./03_APPLICATION/index.html','./03_APPLICATION/app.js','./03_APPLICATION/style.css','./03_APPLICATION/content/routes.json','./04_PUZZLES/PUZZLE_REGISTRY.json','./04_PUZZLES/PACKAGE_MANIFESTS.json'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(VERSION).then(c=>Promise.all(SHELL.map(u=>c.add(u).catch(()=>null)))).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k.startsWith('mindlab6-sw-')&&k!==VERSION).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{
 const r=e.request,u=new URL(r.url);
 if(r.method!=='GET'||u.origin!==location.origin)return;
 e.respondWith((async()=>{
  const cache=await caches.open(VERSION);
  try{const res=await fetch(r);if(res.ok&&res.type==='basic')cache.put(r,res.clone());return res}
  catch(err){const hit=await cache.match(r,{ignoreSearch:u.pathname.endsWith('.html')});if(hit)return hit;throw err}
 })());
});
self.addEventListener('message',e=>{if(e.data?.type==='prefetch'&&Array.isArray(e.data.urls))e.waitUntil(caches.open(VERSION).then(c=>Promise.all(e.data.urls.slice(0,60).map(u=>fetch(u).then(res=>res.ok&&c.put(u,res)).catch(()=>null)))))});
