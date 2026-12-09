// R04.14/R04.09 — MindLab 6 service worker (Grand Final RC3).
// Network-first for every same-origin GET: online players always get current files (the
// verified importer still checks every engine byte). Each successful response is kept in a
// versioned cache so content already opened works offline. Nothing is claimed offline that was
// never fetched; player data (localStorage) is never touched. Only this app's own caches are
// removed on upgrade.
// R02: verify or refresh cached runtime resources before activation; preserve the old worker on failure.
const SCOPE=new URL(self.registration.scope);
const CACHE_PREFIX='mindlab6-sw-scope:'+encodeURIComponent(SCOPE.pathname)+':';
const VERSION=CACHE_PREFIX+'crystal-iii-smart-preload-r03-5-storage-r04-2-liquid-r08-2-fusion-r18b';
const SHELL=["./03_APPLICATION/ui/offline-library.js","./03_APPLICATION/ui/stage-gate.js","./03_APPLICATION/ui/choice-controls.js","./03_APPLICATION/ui/stage-policy.js","./03_APPLICATION/ui/completion.js","./03_APPLICATION/ui/polish-sound.js","./02_CORE/tone.js","./manifest.webmanifest","./03_APPLICATION/ui/app-icon.svg","./03_APPLICATION/ui/runtime-fit.js","./","./index.html","./03_APPLICATION/index.html","./03_APPLICATION/app.js","./03_APPLICATION/style.css","./03_APPLICATION/shell-polish.css","./03_APPLICATION/ui/tokens.css","./03_APPLICATION/ui/components.css","./03_APPLICATION/ui/crystal.css","./03_APPLICATION/ui/components.js","./03_APPLICATION/ui/icons.js","./03_APPLICATION/ui/efficiency.js","./03_APPLICATION/titan-integration.js","./03_APPLICATION/library-sound.js","./03_APPLICATION/world-display.js","./03_APPLICATION/restore-transaction.js","./03_APPLICATION/restore-gate.js","./03_APPLICATION/navigation.js","./03_APPLICATION/presentation.js","./03_APPLICATION/i18n-catalog.js","./03_APPLICATION/content/routes.json","./03_APPLICATION/content/presentation.json","./02_CORE/settings.js","./02_CORE/text-settings.js","./02_CORE/i18n.js","./02_CORE/player-experience.js","./02_CORE/self-check.js","./02_CORE/backup.js","./02_CORE/save-guard.js","./02_CORE/verified-import.js","./02_CORE/registry.js","./02_CORE/host.js","./02_CORE/scope.js","./02_CORE/audio.js","./02_CORE/save.js","./02_CORE/station-context.js","./02_CORE/progress.js","./04_PUZZLES/PUZZLE_REGISTRY.json","./04_PUZZLES/PACKAGE_MANIFESTS.json","./04_PUZZLES/dragonwar1/register.mjs","./NEUROGENESIS/results.mjs","./NEUROGENESIS/index.html","./ATHRAN/regenesis/index.html","./ATHRAN/regenesis/app.mjs","./SEVEN_SEAS/07_LAB/seven-seas-host/index.html","./SEVEN_SEAS/07_LAB/seven-seas-host/lab.js","./03_APPLICATION/ui/stage-strip.js"];
// Upgrade must not carry stale code or art into a new manifest generation.

// Only verified members are stored here; normal browsing never writes to this cache.
const PRELOAD=VERSION+'-verified';
const MANIFEST_URL=new URL('04_PUZZLES/PACKAGE_MANIFESTS.json',SCOPE).href;
const PIN=new URL('__mindlab_internal__/preload-inventory',SCOPE).href;
const WORLD_URL=new URL('03_APPLICATION/content/WORLD_OFFLINE_MANIFEST.json',SCOPE).href;
const WORLD_PIN=new URL('__mindlab_internal__/world-inventory',SCOPE).href;
const INTERNAL=new URL('__mindlab_internal__/',SCOPE).href;
const MEDIA_PREFIX=INTERNAL+'media/';
const MEDIA_ALIAS='x-mindlab-media-key';
const WORLD_IDS=new Set(['seas','brain','athran']);
function validWorldPath(p){return typeof p==='string'&&/^(02_CORE|03_APPLICATION|NEUROGENESIS|LEGACY_NEURO|ATHRAN\/regenesis|ATHRAN_LOCK\/workshops|SEVEN_SEAS\/07_LAB\/seven-seas-host)\/[a-zA-Z0-9_.\/-]+$/.test(p)&&p.split('/').every(x=>x&&x!=='.'&&x!=='..')&&new URL(p,SCOPE).href!==WORLD_URL;}
function validateWorldManifest(m){if(m?.schemaVersion!==1||m.kind!=='mindlab6-offline-worlds'||!Array.isArray(m.worlds)||m.worlds.length!==3||new Set(m.worlds.map(w=>w.id)).size!==3)throw Error('invalid world inventory');for(const w of m.worlds){if(!WORLD_IDS.has(w.id)||!validWorldPath(w.entry)||!Array.isArray(w.files)||!w.files.length||!w.files.some(f=>f.path===w.entry))throw Error('invalid world');const seen=new Set();let n=0;for(const f of w.files){if(!validWorldPath(f.path)||seen.has(f.path)||!Number.isSafeInteger(f.bytes)||f.bytes<0||f.bytes>12*1024*1024||!/^[a-f0-9]{64}$/.test(f.sha256))throw Error('invalid world member');seen.add(f.path);n+=f.bytes;}if(n!==w.totalBytes)throw Error('invalid world total');}return m;}

// Worker-only authoritative planner: input contains package IDs, never URLs.
// Select code and presentation resources first; cap automatic work across both puzzles.
const AUTO_LIMIT=Object.freeze({files:100,bytes:8*1024*1024});
function packagePath(path){
 return typeof path==='string'&&/^(04_PUZZLES|02_CORE)\/[a-zA-Z0-9_.\/-]+$/.test(path)&&path.split('/').every(p=>p&&p!=='.'&&p!=='..');
}
function buildSmartPlan(inventory,ids,limit=AUTO_LIMIT){
 const byId=new Map(inventory.packages.filter(p=>p.active&&p.visibility==='normal').map(p=>[p.id,p]));
 const selected=[...new Set(ids)].slice(0,2).map(id=>byId.get(id)).filter(Boolean);
 const list=[],seen=new Set();let bytes=0;
 const rank=f=>/\.(css|html|woff2?|ttf)$/i.test(f.path)?0:/\.(webp|png|jpg|jpeg|svg|avif|wav|ogg|mp3|m4a)$/i.test(f.path)?1:2;
 // Both code graphs first, then next puzzle's assets, then the second puzzle's assets.
 const candidates=[...selected.flatMap(p=>p.code),...selected.flatMap(p=>p.assets.slice().sort((a,b)=>rank(a)-rank(b)))];
 for(const f of candidates){
  if(!packagePath(f.path)||seen.has(f.path)||!Number.isSafeInteger(f.bytes)||f.bytes<0||!(/^[a-f0-9]{64}$/.test(f.sha256)))continue;
  if(list.length>=limit.files)break;
  if(bytes+f.bytes>limit.bytes)continue;
  seen.add(f.path);list.push(f);bytes+=f.bytes;
 }
 return {files:list,bytes,packages:selected.map(p=>p.id)};
}

let inventoryPromise=null,autoJob=null,manualJob=null,storageJob=null,autoOwner=null,autoAbort=null;
function inventory(){
 if(!inventoryPromise)inventoryPromise=caches.open(PRELOAD).then(c=>c.match(PIN)).then(r=>{if(!r)throw Error('inventory missing');return r.json()}).then(m=>{if(m.count!==85||m.packages?.length!==85)throw Error('inventory invalid');return m}).catch(e=>{inventoryPromise=null;throw e});
 return inventoryPromise;
}
// R04.0: conservative transfer deduplication. Exact media bytes and extension
// must agree; script/HTML/CSS response identity and relative resolution stay untouched.
const MEDIA=/\.(png|webp|jpg|jpeg|gif|avif|svg|woff2?|ttf|otf|wav|ogg|mp3|m4a)$/i;
function mediaKey(f){const ext=MEDIA.exec(f.path)?.[1]?.toLowerCase();return ext?ext+':'+f.bytes+':'+f.sha256:null}
// One canonical payload per exact media identity. Zero-body path markers preserve
// explicit download membership and upgrade semantics. Commit the payload first.
const contentURL=f=>{const key=mediaKey(f);return key?MEDIA_PREFIX+key:null};
const validMediaKey=k=>/^(png|webp|jpg|jpeg|gif|avif|svg|woff2?|ttf|otf|wav|ogg|mp3|m4a):\d+:[a-f0-9]{64}$/.test(k??'');
async function readVerified(cache,url,options){
 const hit=await cache.match(url,options);if(!hit)return null;
 const key=hit.headers.get(MEDIA_ALIAS);if(!key)return hit;
 if(!validMediaKey(key))return null;
 return (await cache.match(MEDIA_PREFIX+key))??null;
}
// Materialize pinned decoded bytes into an independent response, never retain an old
// generation's network-backed response body or its original URL/encoding metadata.
async function independentPinnedResponse(response){
 const headers=new Headers(),type=response.headers.get('content-type');if(type)headers.set('content-type',type);
 return new Response(await response.arrayBuffer(),{status:200,headers});
}
async function storeVerified(cache,url,f,response){
 const key=mediaKey(f);if(!key){await cache.put(url,await independentPinnedResponse(response));return false}
 const canonical=contentURL(f),existing=await cache.match(canonical);
 const reused=!!existing&&await matches(existing,f);
 if(!reused){
  const headers=new Headers(),type=response.headers.get('content-type');if(type)headers.set('content-type',type);
  await cache.put(canonical,new Response(await response.arrayBuffer(),{status:200,headers}));
 }
 await cache.put(url,new Response(null,{status:200,headers:{[MEDIA_ALIAS]:key}}));
 return reused;
}
function readyMember(f,keys){
 const url=new URL(f.path,SCOPE).href,key=contentURL(f);
 return keys.has(url)&&(!key||keys.has(key));
}
function reuseIndex(files,keys){
 const byKey=new Map(),pending=new Map();
 const remember=f=>{const key=mediaKey(f);if(!key)return;const url=new URL(f.path,SCOPE).href;if(!byKey.has(key))byKey.set(key,new Set());byKey.get(key).add(url)};
 for(const f of files)if(readyMember(f,keys))remember(f);
 return {byKey,pending,remember};
}
async function createReuseIndex(verified){
 const files=libraryPlan(await inventory()).files.slice();
 const world=await verified.match(WORLD_PIN);
 if(world)for(const w of validateWorldManifest(await world.json()).worlds)files.push(...w.files);
 return reuseIndex(files,new Set((await verified.keys()).map(r=>r.url)));
}
async function fetchVerified(f,normal,verified,reuse,signal){
 signal?.throwIfAborted();
 const key=mediaKey(f);
 if(!reuse||!key)return fetchVerifiedOne(f,normal,verified,reuse,signal);
 // Serialize identical content only; unrelated media and code retain concurrency.
 const prior=reuse.pending.get(key)??Promise.resolve();
 const work=prior.catch(()=>{}).then(()=>fetchVerifiedOne(f,normal,verified,reuse,signal));
 reuse.pending.set(key,work);
 try{return await work}finally{if(reuse.pending.get(key)===work)reuse.pending.delete(key)}
}
async function fetchVerifiedOne(f,normal,verified,reuse,signal){
 signal?.throwIfAborted();
 const url=new URL(f.path,SCOPE).href;
 const ready=await readVerified(verified,url);
 if(ready&&await matches(ready,f)){await storeVerified(verified,url,f,ready);reuse?.remember(f);return {status:'cached',bytes:f.bytes};}
 await verified.delete(url);
 const canonical=contentURL(f);
 if(canonical){
  const source=await verified.match(canonical);
  if(source&&await matches(source,f)){
   await storeVerified(verified,url,f,source);await normal.delete(url);reuse?.remember(f);
   return {status:'cached',bytes:f.bytes,reused:true};
  }
 }
 const hit=await normal.match(url);
 if(hit&&await matches(hit,f)){
  await storeVerified(verified,url,f,hit);await normal.delete(url);reuse?.remember(f);
  return {status:'cached',bytes:f.bytes};
 }
 const key=mediaKey(f);
 for(const other of reuse?.byKey.get(key)??[]){
  if(other===url)continue;
  const source=await readVerified(verified,other);
  if(!source||!await matches(source,f)){reuse.byKey.get(key).delete(other);continue;}
  await storeVerified(verified,url,f,source);
  await normal.delete(url);reuse.remember(f);
  return {status:'cached',bytes:f.bytes,reused:true};
 }
 signal?.throwIfAborted();
 const res=await fetch(new Request(url,{cache:'no-cache',credentials:'same-origin',signal}));
 if(res.status!==200||!await matches(res,f))throw Error('asset integrity failure: '+f.path);
 await storeVerified(verified,url,f,res);await normal.delete(url);reuse?.remember(f);
 return {status:'downloaded',bytes:f.bytes};
}
async function smartPrefetch(ids,signal){
 const plan=buildSmartPlan(await inventory(),ids);
 const normal=await caches.open(VERSION),verified=await caches.open(PRELOAD);
 const reuse=await createReuseIndex(verified);
 const keys=new Set((await verified.keys()).map(r=>r.url)),needed=new Map();for(const f of plan.files){const key=contentURL(f)??new URL(f.path,SCOPE).href;if(!keys.has(key))needed.set(key,f.bytes);}
 if(!await availableFor([...needed.values()].reduce((n,b)=>n+b,0)))return {status:'quota',packages:plan.packages,planned:plan.files.length,downloaded:0,downloadedBytes:0,failed:0};
 let cursor=0,cached=0,downloaded=0,downloadedBytes=0,reusedBytes=0,failed=0,quota=false;
 // Two concurrent tasks maximum; one automatic job across all clients.
 await Promise.all(Array.from({length:Math.min(2,plan.files.length)},async()=>{
  for(;;){if(quota||signal?.aborted)return;const i=cursor++;if(i>=plan.files.length)return;
   try{const r=await fetchVerified(plan.files[i],normal,verified,reuse,signal);if(r.reused)reusedBytes+=r.bytes;if(r.status==='cached')cached++;else{downloaded++;downloadedBytes+=r.bytes}}
   catch(error){failed++;if(error?.name==='QuotaExceededError')quota=true;}
  }
 }));
 return {status:signal?.aborted?'cancelled':quota?'quota':failed?'partial':'ok',packages:plan.packages,planned:plan.files.length,plannedBytes:plan.bytes,cached,downloaded,downloadedBytes,reusedBytes,failed};
}

const MANUAL_LIMIT=Object.freeze({files:24,bytes:12*1024*1024});
function libraryPlan(m){
 const packages=m.packages.filter(p=>p.active&&p.visibility==='normal'),map=new Map();
 for(const p of packages)for(const f of [...p.code,...p.assets]){
  if(!packagePath(f.path)||!Number.isSafeInteger(f.bytes)||f.bytes<0||!/^[a-f0-9]{64}$/.test(f.sha256))throw Error('invalid library inventory');
  const old=map.get(f.path);if(old&&(old.sha256!==f.sha256||old.bytes!==f.bytes))throw Error('conflicting library inventory');
  if(!old)map.set(f.path,f);
 }
 const files=[...map.values()];
 return {packages:packages.length,files,bytes:files.reduce((n,f)=>n+f.bytes,0)};
}
function librarySnapshot(plan,keys){
 let readyBytes=0,readyFiles=0;const missing=[];
 for(const f of plan.files){if(readyMember(f,keys)){readyBytes+=f.bytes;readyFiles++}else missing.push(f)}
 const needed=new Map();
 for(const f of missing){const key=contentURL(f)??new URL(f.path,SCOPE).href;if(!keys.has(key))needed.set(key,f.bytes);}
 return {packages:plan.packages,totalFiles:plan.files.length,totalBytes:plan.bytes,readyFiles,readyBytes,remainingStorageBytes:[...needed.values()].reduce((n,b)=>n+b,0),missing};
}
function selectLibraryBatch(missing,limit=MANUAL_LIMIT){
 const selected=[];let bytes=0;
 for(const f of missing){if(selected.length>=limit.files)break;if(bytes+f.bytes>limit.bytes&&selected.length)break;selected.push(f);bytes+=f.bytes}
 return selected;
}
async function worldPlan(id){
 if(!WORLD_IDS.has(id))throw Error('unknown world');const c=await caches.open(PRELOAD),r=await c.match(WORLD_PIN);if(!r)throw Error('world inventory not installed');const w=validateWorldManifest(await r.json()).worlds.find(w=>w.id===id);return {packages:1,files:w.files,bytes:w.totalBytes};
}
async function libraryStatus(id='library'){
 const plan=id==='library'?libraryPlan(await inventory()):await worldPlan(id),verified=await caches.open(PRELOAD);
 const keys=new Set((await verified.keys()).map(r=>r.url));
 return librarySnapshot(plan,keys);
}
function publicLibraryState(s,status='ok',extra={}){
 const {missing,...counts}=s;
 return {status,...counts,complete:counts.readyFiles===counts.totalFiles,...extra};
}
// Storage center is read-only until an explicit group deletion request.
const GROUPS=['library','seas','brain','athran'];
async function allPlans(){
 const plans=new Map([['library',libraryPlan(await inventory())]]);
 for(const group of WORLD_IDS)plans.set(group,await worldPlan(group));
 return plans;
}
function exclusivePaths(plans,group,shell){
 if(!plans.has(group))throw Error('unknown storage group');
 const protectedPaths=new Set(shell);
 for(const [id,p] of plans)if(id!==group)for(const f of p.files)protectedPaths.add(new URL(f.path,SCOPE).href);
 return new Set(plans.get(group).files.map(f=>new URL(f.path,SCOPE).href).filter(u=>!protectedPaths.has(u)));
}
function removalPlan(exclusive,records){
 const paths=[],candidate=new Set(),retained=new Set();let bytes=0;
 for(const r of records){
  if(r.url.startsWith(INTERNAL))continue;
  const alias=validMediaKey(r.alias)?r.alias:null;
  if(exclusive.has(r.url)){paths.push(r.url);if(alias)candidate.add(alias);else bytes+=r.bytes??0;}
  else if(alias)retained.add(alias);
 }
 const bodies=[...candidate].filter(key=>!retained.has(key)&&records.some(r=>r.url===MEDIA_PREFIX+key));
 for(const key of bodies)bytes+=Number(key.split(':')[1]);
 return {paths,bodies,bytes};
}
async function cacheRecords(cache,known){
 const records=[];
 for(const req of await cache.keys()){
  const url=req.url;
  if(url.startsWith(INTERNAL)){records.push({url});continue;}
  const hit=await cache.match(req);if(!hit)continue;
  const alias=hit.headers.get(MEDIA_ALIAS);
  // Unknown non-media is never selected for deletion.
  records.push({url,alias,bytes:known.get(url)?.bytes??0});
 }
 return records;
}
function knownMembers(plans){
 const known=new Map();for(const plan of plans.values())for(const f of plan.files)known.set(new URL(f.path,SCOPE).href,f);
 return known;
}
const shellPaths=()=>new Set(SHELL.map(u=>new URL(u,SCOPE).href));
async function storageOverview(){
 const plans=await allPlans(),verified=await caches.open(PRELOAD),known=knownMembers(plans);
 const records=await cacheRecords(verified,known),keys=new Set(records.map(r=>r.url)),shell=shellPaths();
 let logical=0,physical=0;const counted=new Set();
 for(const [url,f] of known){if(!readyMember(f,keys))continue;logical+=f.bytes;const body=contentURL(f)??url;if(!counted.has(body)){counted.add(body);physical+=f.bytes;}}
 let estimate=null;try{const s=await self.navigator?.storage?.estimate?.();if(Number.isFinite(s?.usage)&&Number.isFinite(s?.quota))estimate={usage:s.usage,quota:s.quota};}catch{}
 return {status:'ok',logicalBytes:logical,physicalBytes:physical,savedBytes:logical-physical,estimate,groups:GROUPS.map(group=>{
  const state=publicLibraryState(librarySnapshot(plans.get(group),keys)),removal=removalPlan(exclusivePaths(plans,group,shell),records);
  return {group,...state,releasableBytes:removal.bytes,releasablePaths:removal.paths.length};
 })};
}
async function removeGroup(group){
 const plans=await allPlans(),verified=await caches.open(PRELOAD),normal=await caches.open(VERSION);
 const exclusive=exclusivePaths(plans,group,shellPaths()),known=knownMembers(plans);
 const plan=removalPlan(exclusive,await cacheRecords(verified,known));let removedPaths=0,removedBodies=0;
 // Remove only requested paths, then re-read remaining references before freeing a body.
 // An interrupted deletion leaves an orphan, never a broken surviving reference.
 for(const url of plan.paths)if(await verified.delete(url))removedPaths++;
 const remaining=await cacheRecords(verified,known),live=new Set(remaining.map(r=>r.alias).filter(validMediaKey));
 for(const key of plan.bodies)if(!live.has(key)&&await verified.delete(MEDIA_PREFIX+key))removedBodies++;
 // Ordinary cached runtime copies for this exclusive group can also be discarded.
 // Other groups, shell entries, hidden content and unrelated origin data are untouched.
 for(const req of await normal.keys()){const u=new URL(req.url);u.search='';u.hash='';if(exclusive.has(u.href))await normal.delete(req);}
 return {status:'ok',removedPaths,removedBodies,state:publicLibraryState(await libraryStatus(group)),overview:await storageOverview()};
}
async function availableFor(bytes){
 try{const s=await self.navigator?.storage?.estimate?.();if(Number.isFinite(s?.usage)&&Number.isFinite(s?.quota))return s.quota-s.usage>=bytes+8*1024*1024;}catch{}
 return true;
}
async function libraryBatch(id='library'){
 const before=await libraryStatus(id),selected=selectLibraryBatch(before.missing);
 const normal=await caches.open(VERSION),verified=await caches.open(PRELOAD);
 const reuse=await createReuseIndex(verified);
 const keys=new Set((await verified.keys()).map(r=>r.url)),needed=new Map();
 for(const f of selected){const key=contentURL(f)??new URL(f.path,SCOPE).href;if(!keys.has(key))needed.set(key,f.bytes);}
 if(!await availableFor([...needed.values()].reduce((n,b)=>n+b,0)))return publicLibraryState(before,'quota',{failed:0,downloadedBytes:0,reusedBytes:0});
 let cursor=0,failed=0,downloadedBytes=0,reusedBytes=0,quota=false;
 await Promise.all(Array.from({length:Math.min(3,selected.length)},async()=>{
  for(;;){if(quota)return;const i=cursor++;if(i>=selected.length)return;
   try{const r=await fetchVerified(selected[i],normal,verified,reuse);if(r.reused)reusedBytes+=r.bytes;if(r.status==='downloaded')downloadedBytes+=r.bytes}
   catch(e){failed++;if(e?.name==='QuotaExceededError')quota=true;}
  }
 }));
 const after=await libraryStatus(id);
 return publicLibraryState(after,quota?'quota':failed?'partial':'ok',{failed,downloadedBytes,reusedBytes});
}

// Safari sometimes requests byte ranges for WAV files. Serve a valid single range
// from a complete verified cached response instead of returning a full 200 body.
async function rangeResponse(request,hit){
 const value=request.headers.get('range');if(!value)return hit;
 const m=/^bytes=(\d*)-(\d*)$/.exec(value);if(!m||(!m[1]&&!m[2]))return null;
 const body=await hit.arrayBuffer(),size=body.byteLength;
 const start=m[1]?Number(m[1]):Math.max(0,size-Number(m[2])),end=m[1]&&m[2]?Math.min(size-1,Number(m[2])):size-1;
 if(!Number.isSafeInteger(start)||!Number.isSafeInteger(end)||start<0||start>=size||end<start)return new Response(null,{status:416,headers:{'Content-Range':'bytes */'+size}});
 const headers=new Headers(hit.headers);headers.delete('content-encoding');headers.set('content-length',String(end-start+1));headers.set('content-range','bytes '+start+'-'+end+'/'+size);headers.set('accept-ranges','bytes');
 return new Response(body.slice(start,end+1),{status:206,headers});
}

const ownURL=u=>new URL(u,location).href.startsWith(SCOPE.href);
const hash=async response=>{const bytes=await response.clone().arrayBuffer();return {bytes:bytes.byteLength,sha256:Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',bytes)),x=>x.toString(16).padStart(2,'0')).join('')}};
async function matches(response,expected){if(!response?.ok||!expected)return false;const actual=await hash(response);return actual.bytes===expected.bytes&&actual.sha256===expected.sha256}
async function limited(items,fn){let i=0;await Promise.all(Array.from({length:Math.min(4,items.length)},async()=>{for(;;){const n=i++;if(n>=items.length)return;await fn(items[n])}}))}
// Legacy unscoped cache names were shared across app scopes on an origin.
// Only migrate pinned, exact-scope legacy generations. Do not delete them automatically.
function isScopedGeneration(name){return name.startsWith(CACHE_PREFIX)}
// Shell members can also be pinned package dependencies (e.g. tone.js).
// Retain verified-cache membership on upgrade for native offline import.
function eligibleMigrationRequest(req,{required,expected,wasVerified,scoped}){
 return ownURL(req.url)&&req.method==='GET'&&!req.url.startsWith(INTERNAL)&&
  (!required.has(req.url)||(wasVerified&&expected.has(req.url)))&&
  (scoped||expected.has(req.url));
}
async function previousGenerations(){
 const names=await caches.keys(),legacyVerified=new Set();
 const scoped=names.filter(name=>isScopedGeneration(name)&&name!==VERSION&&name!==PRELOAD);
 if(scoped.length)return scoped; // do not resurrect content removed after migration
 for(const name of names){
  if(!name.startsWith('mindlab6-sw-')||name.startsWith('mindlab6-sw-scope:')||!name.endsWith('-verified'))continue;
  const c=await caches.open(name);if(await c.match(PIN))legacyVerified.add(name);
 }
 return names.filter(name=>name!==VERSION&&name!==PRELOAD&&(isScopedGeneration(name)||legacyVerified.has(name)||legacyVerified.has(name+'-verified')));
}
self.addEventListener('install',e=>{e.waitUntil((async()=>{
 const c=await caches.open(VERSION),verified=await caches.open(PRELOAD),required=new Set(SHELL.map(u=>new URL(u,location).href));
 // Reinstall from a clean target cache; never touch the previous active generation on failure.
 try{
  for(const req of await c.keys())await c.delete(req);
  for(const req of await verified.keys())await verified.delete(req);
  await limited([...required],u=>c.add(new Request(u,{cache:'reload'})));
  const manifestURL=new URL('./04_PUZZLES/PACKAGE_MANIFESTS.json',location).href;
  const snapshot=await c.match(manifestURL);const registry=await snapshot.clone().json();
  if(!Array.isArray(registry.packages)||registry.packages.length!==registry.count||registry.count!==85)throw Error('invalid package inventory');
  const expected=new Map();
  for(const p of registry.packages)for(const f of [...(p.code??[]),...(p.assets??[])]){
   if(typeof f.path!=='string'||!Number.isSafeInteger(f.bytes)||!(/^[a-f0-9]{64}$/.test(f.sha256)))throw Error('invalid manifest member');
   const url=new URL('./'+f.path,location).href,prev=expected.get(url);
   if(prev&&(prev.sha256!==f.sha256||prev.bytes!==f.bytes))throw Error('conflicting package manifest');
   expected.set(url,f);
  }
  await verified.put(PIN,snapshot);
  // Optional while R03 inventory is being certified. Missing inventory disables world download only.
  const worldResponse=await fetch(new Request(WORLD_URL,{cache:'reload'}));
  if(worldResponse.status!==404){if(!worldResponse.ok)throw Error('world inventory unavailable');const worlds=validateWorldManifest(await worldResponse.clone().json());for(const w of worlds.worlds)for(const f of w.files){const u=new URL(f.path,SCOPE).href,prev=expected.get(u);if(prev&&(prev.bytes!==f.bytes||prev.sha256!==f.sha256))throw Error('world manifest conflicts with package');expected.set(u,f);}await verified.put(WORLD_PIN,worldResponse);}
  const previous=new Map();
  for(const k of await previousGenerations()){
   const cache=await caches.open(k);
   const wasVerified=k.endsWith('-verified');
   for(const req of await cache.keys())if(eligibleMigrationRequest(req,{required,expected,wasVerified,scoped:isScopedGeneration(k)})){if(wasVerified||!previous.has(req.url))previous.set(req.url,{cache,req,wasVerified});}
  }
  // Migration writes of identical content serialize as well. Old generation remains
  // untouched until activation, including when quota or integrity aborts installation.
  const migrationPending=new Map();
  const migrate=async(req,entry,response,target)=>{
   if(target!==verified||!mediaKey(entry)){await target.put(req,entry?await independentPinnedResponse(response):response);return;}
   const key=mediaKey(entry),prior=migrationPending.get(key)??Promise.resolve();
   const task=prior.catch(()=>{}).then(()=>storeVerified(verified,req.url,entry,response));
   migrationPending.set(key,task);
   try{await task}finally{if(migrationPending.get(key)===task)migrationPending.delete(key);}
  };
  await limited([...previous.values()],async({cache,req,wasVerified})=>{
   const u=new URL(req.url),entry=expected.get(u.origin+u.pathname);
   const cached=entry?(wasVerified?await readVerified(cache,req.url):await cache.match(req)):null;
   // Reuse only bytes that match the new authoritative manifest.
   const target=entry&&wasVerified?verified:c;
   if(entry&&await matches(cached,entry)){await migrate(req,entry,cached,target);return}
   if(u.pathname.includes('/04_PUZZLES/dragonwar1/055/'))return;
   const fresh=await fetch(new Request(req,{cache:'reload'}));
   // Retired, unlisted resources must not be carried; known package paths are mandatory.
   if(!fresh.ok){if(!entry&&[404,410].includes(fresh.status))return;throw Error('cached runtime refresh failed')}
   if(entry&&!await matches(fresh,entry))throw Error('updated package integrity failed');
   await migrate(req,entry,fresh,target);
  });
  await self.skipWaiting();
 }catch(error){await caches.delete(VERSION);await caches.delete(PRELOAD);throw error}
})())});
self.addEventListener('activate',e=>{e.waitUntil((async()=>{
 // New generation has already refreshed or verified prior content. Never copy stale bytes here.
 for(const k of await caches.keys())if(isScopedGeneration(k)&&k!==VERSION&&k!==PRELOAD)await caches.delete(k);
 await self.clients.claim();
})())});
self.addEventListener('fetch',e=>{
 const r=e.request,u=new URL(r.url);
 if(r.method!=='GET'||!ownURL(u.href))return;
 if(/^[a-f0-9]{64}$/.test(u.searchParams.get('__ml_recover')??'')&&u.pathname.includes('/04_PUZZLES/')){e.respondWith(fetch(new Request(r,{cache:'reload'})));return;}
 if(u.href.startsWith(INTERNAL)){e.respondWith(Promise.resolve(new Response(null,{status:404})));return;}
 e.respondWith((async()=>{
  const cache=await caches.open(VERSION);
  // Explicitly verified package bytes are safe to use immediately. Shell and
  // manifests still refresh online, so normal updates are not blocked.
  if(u.href===MANIFEST_URL){const verified=await caches.open(PRELOAD),snapshot=await verified.match(PIN);if(snapshot)return snapshot;}
  if(u.href===WORLD_URL){const verified=await caches.open(PRELOAD),snapshot=await verified.match(WORLD_PIN);if(snapshot)return snapshot;}
  if(u.href!==MANIFEST_URL&&u.href!==WORLD_URL){
   const verified=await caches.open(PRELOAD),hit=await readVerified(verified,u.href,{ignoreSearch:u.pathname.endsWith('.html')});
   if(hit){const ranged=await rangeResponse(r,hit);if(ranged)return ranged;}
  }
  // Offline-aware shell fallback avoids waiting on a known disconnected network.
  if(self.navigator?.onLine===false){const hit=await cache.match(r,{ignoreSearch:u.pathname.endsWith('.html')});if(hit){const ranged=await rangeResponse(r,hit);if(ranged)return ranged}}
  try{const res=await fetch(r);if(res.status===200&&res.type==='basic'&&!r.headers.has('range'))await cache.put(r,res.clone()).catch(()=>{});return res}
  catch(err){const hit=await cache.match(r,{ignoreSearch:u.pathname.endsWith('.html')});if(hit){const ranged=await rangeResponse(r,hit);if(ranged)return ranged}throw err}
 })());
});
self.addEventListener('message',e=>{
 const data=e.data,port=e.ports?.[0],reply=value=>{try{port?.postMessage(value)}catch{}};
 // Explicit owner download is paged by the visible app. A closed/suspended page
 // cannot trigger a second batch; previously verified files survive reopening.
 if(data?.type==='smart-cancel'){if(e.source?.id&&e.source.id===autoOwner)autoAbort?.abort();reply({status:'ok'});return;}
 const group=data?.group??'library';if(group!=='library'&&!WORLD_IDS.has(group))return;
 if(data?.type==='storage-overview'){
  if(!port)return;
  if(storageJob||autoJob||manualJob){reply({status:'busy'});return;}
  storageJob=storageOverview().then(reply,()=>reply({status:'unavailable'})).finally(()=>{storageJob=null});
  e.waitUntil(storageJob);return;
 }
 if(data?.type==='storage-remove-group'){
  if(!port)return;
  if(data.confirmed!==true||!GROUPS.includes(group)){reply({status:'refused'});return;}
  if(storageJob||autoJob||manualJob){reply({status:'busy'});return;}
  // Only an in-scope, visible app window may initiate deletion.
  if(!e.source||e.source.type!=='window'||!ownURL(e.source.url)||e.source.visibilityState!=='visible'){reply({status:'refused'});return;}
  storageJob=removeGroup(group).then(reply,()=>reply({status:'unavailable'})).finally(()=>{storageJob=null});
  e.waitUntil(storageJob);return;
 }
 if(data?.type==='library-offline-status'){
  if(!port)return;
  e.waitUntil(libraryStatus(group).then(s=>reply(publicLibraryState(s)),()=>reply({status:'unavailable'})));
  return;
 }
 if(data?.type==='library-offline-batch'){
  if(!port)return;
  if(autoJob||manualJob||storageJob){reply({status:'busy'});return}
  manualJob=libraryBatch(group).then(reply,()=>reply({status:'unavailable'})).finally(()=>{manualJob=null});
  e.waitUntil(manualJob);return;
 }
 if(data?.type!=='smart-prefetch'||!Array.isArray(data.ids)||data.ids.length>2||!data.ids.every(x=>typeof x==='string'&&/^pz_[a-z0-9_]+$/.test(x)))return;
 if(autoJob||manualJob||storageJob){reply({status:'busy'});return}
 autoOwner=e.source?.id??null;autoAbort=new AbortController();
 autoJob=smartPrefetch(data.ids,autoAbort.signal).then(reply,()=>reply({status:'unavailable'})).finally(()=>{autoJob=null;autoOwner=null;autoAbort=null});
 e.waitUntil(autoJob);
});
