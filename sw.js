// MINDLAB VI — G1 ATOMIC UPDATE service worker.
//
// Generation identity. BUILD_ID is the sha256 of GENERATION_MANIFEST.json, written by
// TITAN/tools/build-generation.mjs. The manifest covers every shipped file (directly, or through the
// package and world manifests it pins by hash) and this worker's own code. One generation = one exact
// set of bytes.
//
// Version boundary. Every window is bound to the generation it was loaded from, and receives only that
// generation's bytes: cached bytes, or network bytes that match that generation's manifest. A file from
// another generation is never used to fill a gap; such a request gets a classified 409
// (x-mindlab-error: generation-mismatch) instead.
//
// Lifecycle. A new generation installs beside the current one and never forces itself on running
// windows: no skipWaiting during install, no claim over another generation's windows. A window
// activates it at a safe point (cold start, app in background on a non-play screen, or the settings
// button «تحديث الآن»), and only when no other window is in a play session.
//
// Ownership. Which window uses which generation is kept in Cache Storage (not in worker memory), so a
// suspended app or a terminated worker never loses it. A generation's caches are deleted only when no
// living window depends on them. Player data (localStorage) is never touched.
const BUILD_ID='7fd01d268eaaf639353bae67cb7b402f91f41e6402354a142c39d20becd62fd7';
const LAYOUT='g1';
const SCOPE=new URL(self.registration.scope);
const CACHE_PREFIX='mindlab6-sw-scope:'+encodeURIComponent(SCOPE.pathname)+':';
const GEN_PREFIX=CACHE_PREFIX+LAYOUT+'-gen-';
const genCache=id=>GEN_PREFIX+id;
const genVerified=id=>GEN_PREFIX+id+'-verified';
const VERSION=genCache(BUILD_ID);
// Only verified members are stored here; normal browsing never writes to this cache.
const PRELOAD=genVerified(BUILD_ID);
const CONTROL=CACHE_PREFIX+LAYOUT+'-control';
const GEN_RE=/-gen-([a-f0-9]{64})(-verified)?$/;
const isGenerationCache=n=>n.startsWith(GEN_PREFIX)&&GEN_RE.test(n);
// Caches of the pre-G1 layout for this exact scope (R08.2 and earlier). Unscoped legacy names are
// shared across scopes on the origin and are never deleted here.
const isLegacyScoped=n=>n.startsWith(CACHE_PREFIX)&&!n.startsWith(CACHE_PREFIX+LAYOUT+'-');
const isScopedGeneration=n=>isGenerationCache(n)||isLegacyScoped(n);
const MANIFEST_URL=new URL('04_PUZZLES/PACKAGE_MANIFESTS.json',SCOPE).href;
const WORLD_URL=new URL('03_APPLICATION/content/WORLD_OFFLINE_MANIFEST.json',SCOPE).href;
const GEN_URL=new URL('GENERATION_MANIFEST.json',SCOPE).href;
const INTERNAL=new URL('__mindlab_internal__/',SCOPE).href;
const PIN=INTERNAL+'preload-inventory';
const WORLD_PIN=INTERNAL+'world-inventory';
const GEN_PIN=INTERNAL+'generation-manifest';
const COMPLETE=INTERNAL+'generation-complete';
const HANDSHAKE=INTERNAL+'generation';
const MEDIA_PREFIX=INTERNAL+'media/';
const MEDIA_ALIAS='x-mindlab-media-key';

const WORLD_IDS=new Set(['seas','brain','athran']);
function validWorldPath(p){return typeof p==='string'&&/^(02_CORE|03_APPLICATION|NEUROGENESIS|LEGACY_NEURO|ATHRAN\/regenesis|ATHRAN_LOCK\/workshops|SEVEN_SEAS\/07_LAB\/seven-seas-host)\/[a-zA-Z0-9_.\/-]+$/.test(p)&&p.split('/').every(x=>x&&x!=='.'&&x!=='..')&&new URL(p,SCOPE).href!==WORLD_URL;}
function validateWorldManifest(m){if(m?.schemaVersion!==1||m.kind!=='mindlab6-offline-worlds'||!Array.isArray(m.worlds)||m.worlds.length!==WORLD_IDS.size||new Set(m.worlds.map(w=>w.id)).size!==WORLD_IDS.size)throw Error('invalid world inventory');for(const w of m.worlds){if(!WORLD_IDS.has(w.id)||!validWorldPath(w.entry)||!Array.isArray(w.files)||!w.files.length||!w.files.some(f=>f.path===w.entry))throw Error('invalid world');const seen=new Set();let n=0;for(const f of w.files){if(!validWorldPath(f.path)||seen.has(f.path)||!Number.isSafeInteger(f.bytes)||f.bytes<0||f.bytes>12*1024*1024||!/^[a-f0-9]{64}$/.test(f.sha256))throw Error('invalid world member');seen.add(f.path);n+=f.bytes;}if(n!==w.totalBytes)throw Error('invalid world total');}return m;}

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
const storageError=(code,message=code)=>Object.assign(Error(message),{storageCode:code});
const storageFailure=(error,fallback)=>({status:'unavailable',reason:error?.storageCode??
 ({QuotaExceededError:'quota',SecurityError:'cache-access-denied',InvalidStateError:'cache-access-denied',NotAllowedError:'cache-access-denied'}[error?.name]??fallback)});
function inventory(){
 if(!inventoryPromise)inventoryPromise=caches.open(PRELOAD).then(c=>c.match(PIN)).then(r=>{if(!r)throw storageError('package-index-missing');return r.json()}).then(m=>{if(!Number.isSafeInteger(m.count)||!Array.isArray(m.packages)||m.packages.length!==m.count)throw storageError('package-index-invalid');return m}).catch(e=>{inventoryPromise=null;throw e});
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
async function createReuseIndex(verified,keys){
 const files=libraryPlan(await inventory()).files.slice();
 const world=await verified.match(WORLD_PIN);
 if(world)for(const w of validateWorldManifest(await world.json()).worlds)files.push(...w.files);
 return reuseIndex(files,keys);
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
 // Only speculative jobs supply a signal here. Keep foreground fetch and explicit download priority unchanged.
 const options={cache:'no-cache',credentials:'same-origin',signal};if(signal)options.priority='low';
 const res=await fetch(new Request(url,options));
 if(res.status!==200)throw Error('http-'+res.status);
 if(!await matches(res,f))throw Error('member-integrity');
 await storeVerified(verified,url,f,res);await normal.delete(url);reuse?.remember(f);
 return {status:'downloaded',bytes:f.bytes};
}
async function smartPrefetch(ids,signal){
 const plan=buildSmartPlan(await inventory(),ids);
 const normal=await caches.open(VERSION),verified=await caches.open(PRELOAD);
 const keys=new Set((await verified.keys()).map(r=>r.url));
 const reuse=await createReuseIndex(verified,keys),needed=new Map();for(const f of plan.files){const key=contentURL(f)??new URL(f.path,SCOPE).href;if(!keys.has(key))needed.set(key,f.bytes);}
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
const FULL_FAST_LIMIT=Object.freeze({files:96,bytes:24*1024*1024});
function manualProfile(id,mode){
 return id==='full'&&mode==='fast'?{limit:FULL_FAST_LIMIT,workers:6}: {limit:MANUAL_LIMIT,workers:3};
}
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
// The pin is immutable within one generation. Re-read it on each operation (no durable
// or process-wide memo) but scan/validate it just once when all three groups are requested.
async function readWorldPlans(){
 const c=await caches.open(PRELOAD),r=await c.match(WORLD_PIN);
 if(!r)throw storageError('world-index-missing');
 try{return new Map(validateWorldManifest(await r.json()).worlds.map(w=>[w.id,{packages:1,files:w.files,bytes:w.totalBytes}]))}
 catch{throw storageError('world-index-invalid')}
}
async function worldPlan(id){
 if(!WORLD_IDS.has(id))throw Error('unknown world');return (await readWorldPlans()).get(id);
}
// R07: a single verified union of the four player-facing download groups.
function fullInstallPlan(plans){
 const map=new Map();
 for(const plan of plans.values())for(const f of plan.files){
  const prev=map.get(f.path);
  if(prev&&(prev.sha256!==f.sha256||prev.bytes!==f.bytes))throw Error('conflicting full install member '+f.path);
  if(!prev)map.set(f.path,f);
 }
 const files=[...map.values()];
 return {packages:[...plans.values()].reduce((n,p)=>n+p.packages,0),files,bytes:files.reduce((n,f)=>n+f.bytes,0)};
}
async function libraryStatus(id='library'){
 const plan=id==='full'?fullInstallPlan(await allPlans()):id==='library'?libraryPlan(await inventory()):await worldPlan(id),verified=await caches.open(PRELOAD);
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
 const worldPlans=await readWorldPlans();
 for(const group of WORLD_IDS)plans.set(group,worldPlans.get(group));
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
// Boot code of the active generation is never released by a storage action.
const shellPaths=async()=>new Set((await context(BUILD_ID)).gen.precache.map(p=>new URL(p,SCOPE).href));
async function storageOverview(){
 const plans=await allPlans(),verified=await caches.open(PRELOAD),known=knownMembers(plans);
 const records=await cacheRecords(verified,known),keys=new Set(records.map(r=>r.url)),shell=await shellPaths();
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
 const exclusive=exclusivePaths(plans,group,await shellPaths()),known=knownMembers(plans);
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
async function libraryBatch(id='library',mode='safe',onProgress){
 const profile=manualProfile(id,mode);
 const normal=await caches.open(VERSION),verified=await caches.open(PRELOAD);
 const plans=await allPlans();
 const plan=id==='full'?fullInstallPlan(plans):plans.get(id);
 if(!plan)throw Error('unknown storage group');
 const keys=new Set((await verified.keys()).map(r=>r.url)),needed=new Map();
 const before=librarySnapshot(plan,keys),selected=selectLibraryBatch(before.missing,profile.limit);
 const reuse=reuseIndex(fullInstallPlan(plans).files,keys);
 for(const f of selected){const key=contentURL(f)??new URL(f.path,SCOPE).href;if(!keys.has(key))needed.set(key,f.bytes);}
 if(!await availableFor([...needed.values()].reduce((n,b)=>n+b,0)))return publicLibraryState(before,'quota',{failed:0,downloadedBytes:0,reusedBytes:0});
 let cursor=0,failed=0,downloadedBytes=0,reusedBytes=0,quota=false,doneFiles=0,doneBytes=0,lastProgress=0,failures=[];
 await Promise.all(Array.from({length:Math.min(profile.workers,selected.length)},async()=>{
  for(;;){if(quota)return;const i=cursor++;if(i>=selected.length)return;
   try{const r=await fetchVerified(selected[i],normal,verified,reuse);if(r.reused)reusedBytes+=r.bytes;if(r.status==='downloaded')downloadedBytes+=r.bytes;doneFiles++;doneBytes+=selected[i].bytes;if(onProgress&&Date.now()-lastProgress>=250){lastProgress=Date.now();onProgress({...publicLibraryState(before),readyFiles:before.readyFiles+doneFiles,readyBytes:before.readyBytes+doneBytes,complete:false})}}
   catch(e){failed++;if(e?.name==='QuotaExceededError')quota=true;else if(failures.length<5)failures.push({path:selected[i].path,reason:/^http-\d{3}$|^member-integrity$/.test(e?.message)?e.message:'network-or-storage'});}
  }
 }));
 const after=librarySnapshot(plan,new Set((await verified.keys()).map(r=>r.url)));
 return publicLibraryState(after,quota?'quota':failed?'partial':'ok',{failed,downloadedBytes,reusedBytes,failures});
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

// ───────────────────────── G1.1 generation identity ─────────────────────────
const hex=buf=>Array.from(new Uint8Array(buf),x=>x.toString(16).padStart(2,'0')).join('');
const json=(value,init={})=>new Response(JSON.stringify(value),{...init,headers:{'content-type':'application/json',...(init.headers??{})}});
// A classified refusal. The page treats 409 as "this window must reload into the current generation".
// A page opened offline that this device never downloaded says so plainly (it is not an update in progress).
const PROBLEM_PAGE={
 'offline-missing':'<h1 style="font-size:1.3rem">هذه الصفحة غير محمّلة للعمل دون اتصال</h1><p>لا يوجد اتصال بالإنترنت الآن، ولم تُنزَّل ملفات هذه الصفحة على هذا الجهاز بعد. اتصل بالإنترنت، أو نزّل الحزم من مركز التحميل لتعمل دون اتصال لاحقًا.</p>',
 default:'<p>يجري إكمال تحديث التطبيق.</p>'};
const problemPage=code=>'<!doctype html><html lang="ar" dir="rtl" data-mindlab-problem="'+(PROBLEM_PAGE[code]?code:'default')+'"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><link rel="icon" href="'+new URL('03_APPLICATION/ui/app-icon.svg',SCOPE).href+'" type="image/svg+xml"><title>MINDLAB VI</title><body style="font-family:Tajawal,system-ui,sans-serif;padding:2rem 1.25rem;text-align:center;background:#f5f1e7;color:#2f2a22;line-height:1.7">'+(PROBLEM_PAGE[code]??PROBLEM_PAGE.default)+'<p style="display:flex;flex-wrap:wrap;gap:.75rem;justify-content:center"><button onclick="location.reload()" style="min-height:44px;padding:0 1rem">إعادة المحاولة</button>'+(code==='offline-missing'?'<a href="'+new URL('03_APPLICATION/index.html#downloads',SCOPE).href+'" style="min-height:44px;display:inline-flex;align-items:center;padding:0 1rem">مركز التحميل</a><a href="'+new URL('03_APPLICATION/index.html#home',SCOPE).href+'" style="min-height:44px;display:inline-flex;align-items:center;padding:0 1rem">العودة إلى MINDLAB VI</a>':'')+'</p></body></html>';
const problem=(status,code,navigate=false)=>navigate
 ?new Response(problemPage(code),{status,headers:{'content-type':'text/html; charset=utf-8','x-mindlab-error':code,'cache-control':'no-store'}})
 :json({error:code},{status,headers:{'x-mindlab-error':code,'cache-control':'no-store'}});
const canonical=href=>{const u=new URL(href);u.search='';u.hash='';if(u.pathname.endsWith('/'))u.pathname+='index.html';return u.href};
function validateGeneration(g){
 const member=f=>f&&typeof f.path==='string'&&Number.isSafeInteger(f.bytes)&&f.bytes>=0&&/^[a-f0-9]{64}$/.test(f.sha256);
 if(g?.schemaVersion!==1||g.kind!=='mindlab6-generation'||!member(g.manifests?.packages)||typeof g.worker?.path!=='string'||!/^[a-f0-9]{64}$/.test(g.worker?.sha256??'')||!Array.isArray(g.precache)||!Array.isArray(g.files))throw Error('invalid generation manifest');
 if(g.manifests.worlds!=null&&!member(g.manifests.worlds))throw Error('invalid generation manifest');
 for(const f of g.files)if(!Array.isArray(f)||!member({path:f[0],bytes:f[1],sha256:f[2]}))throw Error('invalid generation member');
 return g;
}
// path → exact bytes of one generation: package members, world members and every other shipped file.
function generationEntries(gen,registry,worlds){
 const map=new Map(),add=f=>{const u=new URL(f.path,SCOPE).href,prev=map.get(u);if(prev&&(prev.bytes!==f.bytes||prev.sha256!==f.sha256))throw Error('conflicting generation member '+f.path);map.set(u,{path:f.path,bytes:f.bytes,sha256:f.sha256})};
 for(const p of registry.packages)for(const f of [...(p.code??[]),...(p.assets??[])]){
  if(typeof f.path!=='string'||!Number.isSafeInteger(f.bytes)||!(/^[a-f0-9]{64}$/.test(f.sha256)))throw Error('invalid manifest member');add(f);
 }
 for(const w of worlds?.worlds??[])for(const f of w.files)add(f);
 for(const [path,bytes,sha256] of gen.files)add({path,bytes,sha256});
 return map;
}
// Generation contexts are rebuilt from Cache Storage on demand, so a restarted worker serves the
// same bytes it served before it was terminated.
const contexts=new Map();
function context(id){
 if(!contexts.has(id))contexts.set(id,(async()=>{
  const normal=await caches.open(genCache(id)),verified=await caches.open(genVerified(id));
  const [complete,g,p,w]=await Promise.all([normal.match(COMPLETE),normal.match(GEN_PIN),verified.match(PIN),verified.match(WORLD_PIN)]);
  if(!complete||!g||!p)throw Error('generation '+id.slice(0,12)+' unavailable');
  const gen=validateGeneration(await g.json()),registry=await p.json(),worlds=w?await w.json():null;
  // These members were committed to this same generation's NORMAL cache by install().
  const bootURLs=new Set(gen.precache.map(path=>new URL(path,SCOPE).href));
  return {id,normal,verified,gen,bootURLs,entries:generationEntries(gen,registry,worlds)};
 })().catch(e=>{contexts.delete(id);throw e}));
 return contexts.get(id);
}

// ───────────────────────── G1.4 ownership (durable) ─────────────────────────
let controlPromise=null;
const control=()=>controlPromise??=caches.open(CONTROL);
const CLIENT_KEY=INTERNAL+'client/';
const memo=new Map();
async function readJSON(key){try{const r=await (await control()).match(key);return r?await r.json():null}catch{return null}}
async function writeJSON(key,value){await (await control()).put(key,json(value))}
async function clientRecord(id){
 if(!id)return null;if(memo.has(id))return memo.get(id);
 const rec=await readJSON(CLIENT_KEY+encodeURIComponent(id));if(rec)memo.set(id,rec);return rec;
}
async function bindClient(id,gen,state='unknown',seen=false){
 if(!id)return;const prev=await clientRecord(id),now=Date.now();
 const rec={gen:prev?.gen??gen,state:prev?.state??state,born:prev?.born??now,t:now,seen:!!(prev?.seen||seen)};
 memo.set(id,rec);await writeJSON(CLIENT_KEY+encodeURIComponent(id),rec);
}
async function setClientState(id,state){
 const prev=await clientRecord(id);if(!prev)return bindClient(id,BUILD_ID,state);
 const rec={...prev,state,t:Date.now()};memo.set(id,rec);await writeJSON(CLIENT_KEY+encodeURIComponent(id),rec);
}
let lastNavigation=0;
async function generationFor(e){
 const r=e.request;
 if(r.mode==='navigate'){
  // A navigation always starts a window on the newest complete generation this worker owns.
  lastNavigation=Date.now();
  const id=e.resultingClientId||'';
  if(id)await bindClient(id,BUILD_ID,'safe');
  return BUILD_ID;
 }
 const rec=await clientRecord(e.clientId);if(rec)return rec.gen;
 // A window whose navigation could not be attributed (resultingClientId unsupported): its first
 // subresource request follows the navigation this worker just served.
 const legacy=await readJSON(INTERNAL+'legacy');
 const gen=(Date.now()-lastNavigation<30000||!legacy)?BUILD_ID:'legacy';
 await bindClient(e.clientId,gen,'unknown',true);
 return gen;
}
// WebKit case B (G0/G1 forensics): in WebKit, deleting a Cache Storage record whose bytes are identical
// to a record of a living generation breaks that living record ("WebKit encountered an internal error"
// on read, then every fetch of the window fails). Reproduced 3/3 with full deletion and 1/1 with
// per-record deletion; 3/3 clean when records with shared bytes are kept and only unique bytes are
// deleted; 1/1 clean with no deletion (09_PREVIEW_QA/g1_scenarios.py collect). Consistent with
// WebKit's content-shared body storage; the WebKit-internal cause is not observable from scripts.
// So in WebKit a collected cache keeps the records whose bytes a living generation still uses, and is
// removed once it holds none. Other engines delete the whole cache.
const SHARED_BODIES=/AppleWebKit/.test(self.navigator?.userAgent??'')&&!/(Chrome|Chromium|Edg|Firefox)\//.test(self.navigator?.userAgent??'');
const RETAINED=INTERNAL+'retained/';
async function release(name,keep){
 if(!SHARED_BODIES){await caches.delete(name);return}
 const marker=RETAINED+encodeURIComponent(name),seen=await readJSON(marker),live=[...keep].sort().join(',');
 if(seen?.live===live)return; // already reduced against these same living generations
 const shas=new Set();
 for(const id of keep){try{for(const f of (await context(id)).entries.values())shas.add(f.sha256)}catch{}}
 const c=await caches.open(name);let kept=0;
 for(const req of await c.keys()){
  let shared=false;
  const media=/\/media\/[a-z0-9]+:\d+:([a-f0-9]{64})$/.exec(req.url);
  if(media)shared=shas.has(media[1]);
  else{const r=await c.match(req);const alias=r?.headers.get(MEDIA_ALIAS);
   if(alias)shared=shas.has(alias.split(':').pop());else if(r?.ok)shared=shas.has((await hash(r)).sha256);}
  if(shared)kept++;else await c.delete(req);
 }
 if(kept)await writeJSON(marker,{live,kept,t:Date.now()});
 else{await caches.delete(name);await (await control()).delete(marker)}
}
let collecting=null,lastCollect=0,collectAgain=false;
// First activation request of each window of an earlier generation (see 'generation-activate').
const earlyActivation=new Set();
// Delete a generation only when no living window depends on it. Generations that another worker is
// installing, or that are installed and waiting, are never touched.
function collect(){
 if(collecting)return collecting;
 lastCollect=Date.now();
 return collecting=(async()=>{
  const ctl=await control(),now=Date.now(),keep=new Set([BUILD_ID]);let legacyNeeded=false;
  const live=new Set((await self.clients.matchAll({includeUncontrolled:true,type:'all'})).map(c=>c.id));
  for(const req of await ctl.keys()){
   if(!req.url.startsWith(CLIENT_KEY))continue;
   const id=decodeURIComponent(req.url.slice(CLIENT_KEY.length)),rec=await readJSON(req.url);
   if(!live.has(id)&&(!rec||rec.seen||now-(rec.born??0)>120000)){await ctl.delete(req);memo.delete(id);continue}
   if(live.has(id)&&rec&&!rec.seen){const next={...rec,seen:true};memo.set(id,next);await writeJSON(req.url,next)}
   if(rec?.gen==='legacy')legacyNeeded=true;else if(rec?.gen)keep.add(rec.gen);
  }
  // A previous generation kept only for windows: the next window report collects again without waiting for
  // the throttle (at a navigation the previous document of the navigating tab is still listed alive).
  collectAgain=legacyNeeded||keep.size>1;
  const pending=!!(self.registration.installing||self.registration.waiting);
  for(const req of await ctl.keys()){
   if(!req.url.startsWith(INTERNAL+'installing/'))continue;
   const id=req.url.slice((INTERNAL+'installing/').length),rec=await readJSON(req.url);
   if(pending||now-(rec?.t??0)<3600000)keep.add(id);else await ctl.delete(req);
  }
  for(const name of await caches.keys()){
   if(isGenerationCache(name)){const id=GEN_RE.exec(name)[1];if(!keep.has(id)){await release(name,keep);contexts.delete(id)}continue}
   if(isLegacyScoped(name)&&!legacyNeeded)await release(name,keep);
  }
  if(!legacyNeeded)await ctl.delete(INTERNAL+'legacy');
 })().catch(()=>{}).finally(()=>{collecting=null});
}

// ───────────────────────── install (G1.2 atomic boundary) ─────────────────────────
// Reuse of content from earlier generations: only bytes identical to this generation's manifest.
// Same-scope generations take precedence; do not resurrect unscoped older caches.
function eligibleMigrationRequest(req,{required,expected,wasVerified,scoped}){
 return ownURL(req.url)&&req.method==='GET'&&!req.url.startsWith(INTERNAL)&&
  (!required.has(req.url)||(wasVerified&&expected.has(req.url)))&&
  (scoped||expected.has(req.url));
}
// An installed puzzle can gain new file paths (e.g. replacement artwork). Looking up
// previous URLs alone silently leaves those files online-only after the upgrade.
// Preserve complete, verified packages of the current generation only: a partial
// prefetch, a deleted download or another scope must not trigger a fresh install.
async function carryCompletePackages(id,cache,requests,registry,previous){
 const pin=await cache.match(PIN);
 if(!pin)return;
 const normal=await caches.open(genCache(id)),marker=await normal.match(COMPLETE);
 if(!marker||await marker.text()!==id)return;
 const manifest=await normal.match(GEN_PIN);
 if(!manifest)return;
 const bytes=await manifest.arrayBuffer();
 if(hex(await crypto.subtle.digest('SHA-256',bytes))!==id)return;
 const oldGeneration=JSON.parse(new TextDecoder().decode(bytes));
 if(!await matches(pin.clone(),oldGeneration.manifests?.packages))return;
 const old=await pin.json();
 if(!Array.isArray(old.packages)||old.count!==old.packages.length)return;
 const keys=new Set(requests.map(r=>r.url)),ready=new Map();
 for(const p of old.packages){
  if(!p.active||p.visibility!=='normal'||!p.code?.length||!Array.isArray(p.assets))continue;
  if([...p.code,...p.assets].every(f=>readyMember(f,keys)))ready.set(p.id,p.number);
 }
 for(const p of registry.packages){
  if(!p.active||p.visibility!=='normal'||!ready.has(p.id)||ready.get(p.id)!==p.number)continue;
  for(const f of [...p.code,...p.assets]){
   if(!packagePath(f.path))continue;
   const url=new URL(f.path,SCOPE).href;
   // New paths are fetched through fetchExact and written by the same atomic migration
   // as existing paths; the old generation stays active if even one is unavailable.
   if(!previous.get(url)?.wasVerified)previous.set(url,{cache,req:{url},wasVerified:true});
  }
 }
}
async function previousGenerations(){
 const names=await caches.keys(),out=new Set();
 const scoped=names.filter(n=>n!==VERSION&&n!==PRELOAD&&n!==CONTROL&&isScopedGeneration(n));
 if(scoped.length)return scoped;
 for(const n of names){
  if(n===VERSION||n===PRELOAD||n===CONTROL)continue;
  if(isGenerationCache(n)||isLegacyScoped(n)){out.add(n);continue}
  if(n.startsWith('mindlab6-sw-')&&!n.startsWith('mindlab6-sw-scope:')&&n.endsWith('-verified')){
   const c=await caches.open(n);if(await c.match(PIN)){out.add(n);if(names.includes(n.slice(0,-9)))out.add(n.slice(0,-9))}
  }
 }
 return [...out];
}
// R04: reuse the browser's HTTP cache first (the page may have just downloaded the same pinned file,
// e.g. PACKAGE_MANIFESTS.json), then verify exact bytes + sha256 as before. Any mismatch, error or
// non-OK answer falls back to one network reload, which is verified the same way.
async function fetchExact(url,f){
 try{const c=await fetch(new Request(url,{cache:'force-cache',credentials:'same-origin'}));if(c.ok&&await matches(c.clone(),f))return c}catch{}
 let r;
 try{r=await fetch(new Request(url,{cache:'reload',credentials:'same-origin'}))}
 catch{throw Object.assign(storageError('network-request-failed'),{storagePath:f.path})}
 if(!r.ok)throw Object.assign(storageError('http-'+r.status),{storagePath:f.path});
 if(!await matches(r,f))throw Object.assign(storageError('member-integrity','generation member mismatch: '+f.path),{storagePath:f.path});
 return r;
}
async function install(){
 const ctl=await control();
 let phase='cache-open',member=null;await writeJSON(INTERNAL+'installing/'+BUILD_ID,{t:Date.now()});
 try{
  // Idempotent: a reinstall or a concurrent install of the same generation never clears entries a
  // running window may be reading; it only adds or replaces entries that fail verification.
  const normal=await caches.open(VERSION),verified=await caches.open(PRELOAD);
  phase='generation-index';member='GENERATION_MANIFEST.json';
  const g=await fetch(new Request(GEN_URL,{cache:'reload',credentials:'same-origin'}));
  if(!g.ok)throw storageError('http-'+g.status);
  const genBytes=await g.arrayBuffer();
  if(hex(await crypto.subtle.digest('SHA-256',genBytes))!==BUILD_ID)throw storageError('member-integrity','generation manifest does not belong to this worker');
  const gen=validateGeneration(JSON.parse(new TextDecoder().decode(genBytes)));
  phase='package-index';member=gen.manifests.packages.path;
  const pkg=await fetchExact(MANIFEST_URL,gen.manifests.packages),registry=await pkg.clone().json();
  if(!Number.isSafeInteger(registry.count)||!Array.isArray(registry.packages)||registry.packages.length!==registry.count)throw Error('invalid package inventory');
  let worldResponse=null,worlds=null;
  if(gen.manifests.worlds){phase='world-index';member=gen.manifests.worlds.path;worldResponse=await fetchExact(WORLD_URL,gen.manifests.worlds);worlds=validateWorldManifest(await worldResponse.clone().json())}
  const expected=generationEntries(gen,registry,worlds);
  const previous=new Map(),currentId=(await readJSON(INTERNAL+'current'))?.id;
  for(const k of await previousGenerations()){
   const cache=await caches.open(k),wasVerified=k.endsWith('-verified'),requests=await cache.keys();
   if(currentId&&k===genVerified(currentId))await carryCompletePackages(currentId,cache,requests,registry,previous);
   for(const req of requests){
    if(!ownURL(req.url)||req.method!=='GET'||req.url.startsWith(INTERNAL))continue;
    const url=canonical(req.url);if(!expected.has(url))continue; // retired or unlisted: never carried
    if(wasVerified||!previous.has(url))previous.set(url,{cache,req,wasVerified});
   }
  }
  const migrationPending=new Map();
  const put=async(url,entry,response,target)=>{
   if(target!==verified||!mediaKey(entry)){await target.put(url,await independentPinnedResponse(response));return}
   const key=mediaKey(entry),prior=migrationPending.get(key)??Promise.resolve();
   const task=prior.catch(()=>{}).then(()=>storeVerified(verified,url,entry,response));
   migrationPending.set(key,task);
   try{await task}finally{if(migrationPending.get(key)===task)migrationPending.delete(key)}
  };
  // Copies are detached into fresh bytes: a stored entry never streams from another cache that a
  // later collection may delete.
  const reuse=async url=>{const p=previous.get(url);if(!p)return null;try{const hit=p.wasVerified?await readVerified(p.cache,p.req.url):await p.cache.match(p.req);if(!hit?.ok)return null;const headers=new Headers(),type=hit.headers.get('content-type');if(type)headers.set('content-type',type);return new Response(await hit.arrayBuffer(),{status:200,headers})}catch{return null}};
  // 1) Boot code: every precache member, exact bytes, before the generation may activate.
  const required=gen.precache.map(p=>new URL(p,SCOPE).href);
  phase='boot-files';member=null;
  await limited(required,async url=>{
   const f=expected.get(url);if(!f)throw Error('precache member outside generation: '+url);
   if(await matches(await normal.match(url),f))return;
   const cached=await reuse(url);if(await matches(cached,f)){await normal.put(url,cached);return}
   await normal.put(url,await fetchExact(url,f));
  });
  // 2) Content the player already had offline: carry identical bytes, refresh changed ones.
  const requiredSet=new Set(required);
  phase='restore-files';
  await limited([...previous.keys()].filter(u=>eligibleMigrationRequest({url:u,method:'GET'},{required:requiredSet,expected,wasVerified:previous.get(u).wasVerified,scoped:true})),async url=>{
   const f=expected.get(url),p=previous.get(url),target=p.wasVerified?verified:normal;
   if(target===normal&&await matches(await normal.match(url),f))return;
   if(target===verified&&await matches(await readVerified(verified,url),f))return;
   const cached=await reuse(url);
   await put(url,f,await matches(cached,f)?cached:await fetchExact(url,f),target);
  });
  // 3) Pins last, completion marker very last: a generation without the marker is never served.
  phase='write-indexes';
  await normal.put(GEN_PIN,new Response(genBytes,{headers:{'content-type':'application/json'}}));
  // Store independent bodies under the synthetic index keys, not network Response objects.
  // WebKit may otherwise retain network response identity/metadata for a different URL.
  // Fail closed if a completed write cannot be read back with the exact pinned bytes.
  await verified.put(PIN,await independentPinnedResponse(pkg));
  if(!await matches(await verified.match(PIN),gen.manifests.packages))
   throw storageError('package-index-write-verification');
  if(worldResponse){
   await verified.put(WORLD_PIN,await independentPinnedResponse(worldResponse));
   if(!await matches(await verified.match(WORLD_PIN),gen.manifests.worlds))
    throw storageError('world-index-write-verification');
  }else await verified.delete(WORLD_PIN);
  await normal.put(COMPLETE,new Response(BUILD_ID));
  contexts.delete(BUILD_ID);
  await ctl.delete(INTERNAL+'storage-install-error').catch(()=>{});
 }catch(error){
  // The current generation is never touched by a failed install (network, integrity, quota).
  await writeJSON(INTERNAL+'storage-install-error',{generation:BUILD_ID,phase,member:error?.storagePath??member,reason:storageFailure(error,phase).reason,at:Date.now()}).catch(()=>{});
  await ctl.delete(INTERNAL+'installing/'+BUILD_ID).catch(()=>{});
  throw error;
 }
}
self.addEventListener('install',e=>{e.waitUntil(install())});

// ───────────────────────── G1.3 safe lifecycle ─────────────────────────
self.addEventListener('activate',e=>{e.waitUntil((async()=>{
 const ctl=await control(),names=await caches.keys(),prev=await readJSON(INTERNAL+'current');
 const legacyNames=names.filter(isLegacyScoped);
 if(legacyNames.length){const known=await readJSON(INTERNAL+'legacy');await writeJSON(INTERNAL+'legacy',{caches:[...new Set([...(known?.caches??[]),...legacyNames])].filter(n=>names.includes(n))})}
 // Windows that were running before this activation keep the generation they were loaded from.
 const before=prev?.id&&prev.id!==BUILD_ID?prev.id:legacyNames.length?'legacy':null;
 for(const c of await self.clients.matchAll({includeUncontrolled:true,type:'all'}))if(!await clientRecord(c.id))await bindClient(c.id,before??BUILD_ID,'unknown',true);
 await writeJSON(INTERNAL+'current',{id:BUILD_ID,t:Date.now()});
 await ctl.delete(INTERNAL+'installing/'+BUILD_ID);
 // First generation on this device only: no other generation exists, so taking control of the
 // windows that loaded these same files cannot mix versions.
 if(!before&&!prev)await self.clients.claim();
 await collect();
})())});

// Multi-client safety: activation is refused while another window is in a play session, or while a
// visible window of unknown state (a pre-G1 window) is open.
async function blockers(requester){
 const out=[];
 for(const c of await self.clients.matchAll({includeUncontrolled:true,type:'window'})){
  if(c.id===requester)continue;
  // Read fresh from Cache Storage: states are written by the active worker, not by this one.
  const rec=await readJSON(CLIENT_KEY+encodeURIComponent(c.id)),state=rec?.state??'unknown';
  if(state==='play'||(state==='unknown'&&c.visibilityState==='visible'))out.push(state);
 }
 return out;
}

// ───────────────────────── fetch (G1.2 / G1.6) ─────────────────────────
async function serveGeneration(e,id){
 const r=e.request,u=new URL(r.url),url=canonical(r.url);
 let ctx;
 try{ctx=await context(id)}catch{
  // The generation this window was loaded from is gone (e.g. storage evicted by the system).
  // Never substitute another generation's bytes into it.
  if(id!==BUILD_ID)return problem(409,'generation-mismatch');
  return fetch(r); // this worker's own generation is not installed: plain network, never cached
 }
 if(url===MANIFEST_URL)return (await ctx.verified.match(PIN))??problem(409,'generation-mismatch');
 if(url===WORLD_URL)return (await ctx.verified.match(WORLD_PIN))??new Response(null,{status:404});
 if(url===GEN_URL)return (await ctx.normal.match(GEN_PIN))??problem(409,'generation-mismatch');
 const entry=ctx.entries.get(url);
 if(!entry)return fetch(r); // not shipped by any generation (developer or QA files)
 const recover=u.searchParams.get('__ml_recover')===entry.sha256;
 if(!recover){
  // Foreground launch/navigation: avoid one persistent-storage miss per boot member.
  // Both stores belong to this window's generation; keep the normal verified-media
  // priority for everything else and preserve fallback if a boot entry was evicted.
  const hit=ctx.bootURLs.has(url)
   ? (await ctx.normal.match(url))??(await readVerified(ctx.verified,url))
   : (await readVerified(ctx.verified,url))??(await ctx.normal.match(url));
  if(hit){const ranged=await rangeResponse(r,hit);if(ranged)return ranged}
 }
 let fresh;
 try{fresh=await fetch(new Request(url,{cache:recover?'reload':'no-cache',credentials:'same-origin'}))}
 catch{return problem(504,'offline-missing',r.mode==='navigate')}
 if(!fresh.ok)return fresh;
 if(!await matches(fresh,entry))return problem(409,'generation-mismatch',r.mode==='navigate');
 e.waitUntil(ctx.normal.put(url,fresh.clone()).catch(()=>{}));
 return (await rangeResponse(r,fresh))??fresh;
}
// Windows of the pre-G1 layout are served only from the caches they were using.
async function serveLegacy(e){
 const r=e.request,u=new URL(r.url),html=u.pathname.endsWith('.html');
 const names=(await readJSON(INTERNAL+'legacy'))?.caches??[],all=await caches.keys();
 for(const n of names.filter(n=>n.endsWith('-verified')&&all.includes(n))){
  const c=await caches.open(n);
  if(canonical(r.url)===MANIFEST_URL){const pin=await c.match(PIN);if(pin)return pin}
  const hit=await readVerified(c,u.href,{ignoreSearch:html});
  if(hit){const ranged=await rangeResponse(r,hit);if(ranged)return ranged}
 }
 for(const n of names.filter(n=>!n.endsWith('-verified')&&all.includes(n))){
  const hit=await (await caches.open(n)).match(r,{ignoreSearch:html});
  if(hit){const ranged=await rangeResponse(r,hit);if(ranged)return ranged}
 }
 return problem(409,'generation-mismatch');
}
self.addEventListener('fetch',e=>{
 const r=e.request,u=new URL(r.url);
 if(r.method!=='GET'||!ownURL(u.href))return;
 if(u.href===HANDSHAKE){e.respondWith((async()=>{const rec=await clientRecord(e.clientId);return json({schemaVersion:1,worker:BUILD_ID,client:rec?.gen??null},{headers:{'cache-control':'no-store'}})})());return}
 if(u.href.startsWith(INTERNAL)){e.respondWith(Promise.resolve(new Response(null,{status:404})));return}
 e.respondWith((async()=>{
  const id=await generationFor(e);
  if(r.mode==='navigate'&&Date.now()-lastCollect>30000)e.waitUntil(collect());
  return id==='legacy'?serveLegacy(e):serveGeneration(e,id);
 })());
});

// ───────────────────────── messages ─────────────────────────
const fromOwnWindow=e=>e.source&&e.source.type==='window'&&ownURL(e.source.url);
async function diagnostics(){
 // Engineering data only: generations, cache sizes in entries, window counts per generation/state.
 // No URLs of the player's pages, no storage contents, no identifiers.
 const names=await caches.keys(),gens={};
 for(const n of names)if(isGenerationCache(n)){const id=GEN_RE.exec(n)[1].slice(0,12);gens[id]??={};gens[id][n.endsWith('-verified')?'verified':'normal']=(await (await caches.open(n)).keys()).length}
 const windows={};
 for(const c of await self.clients.matchAll({includeUncontrolled:true,type:'window'})){const rec=await clientRecord(c.id),k=(rec?.gen==='legacy'?'legacy':rec?.gen?.slice(0,12)??'unbound')+':'+(rec?.state??'unknown');windows[k]=(windows[k]??0)+1}
 return {schemaVersion:1,worker:BUILD_ID.slice(0,12),layout:LAYOUT,state:self.serviceWorker?.state??null,generations:gens,legacyCaches:names.filter(isLegacyScoped).length,windows,pending:{installing:!!self.registration.installing,waiting:!!self.registration.waiting}};
}
async function storageDiagnostics(clientId){
 const rec=await clientRecord(clientId);
 const result={status:'ok',worker:BUILD_ID,client:rec?.gen??null,groups:[]};
 try{
  const verified=await caches.open(PRELOAD),keys=new Set((await verified.keys()).map(r=>r.url));
  result.complete=!!(await (await caches.open(VERSION)).match(COMPLETE));
  for(const group of GROUPS){
   try{
    const library=group==='library'?await inventory():null;
    const plan=library?libraryPlan(library):await worldPlan(group);
    const state=librarySnapshot(plan,keys);
    const readyPackages=library?library.packages.filter(p=>p.active&&p.visibility==='normal'&&
     [...p.code,...p.assets].every(f=>readyMember(f,keys))).length:Number(state.missing.length===0);
    result.groups.push({group,...publicLibraryState(state),readyPackages,missingCount:state.missing.length,
     missingSample:state.missing.slice(0,8).map(f=>f.path)});
   }catch(error){result.groups.push({group,...storageFailure(error,'inventory-read-failed')});}
  }
 }catch(error){Object.assign(result,storageFailure(error,'cache-read-failed'));}
 return result;
}
self.addEventListener('message',e=>{
 const data=e.data,port=e.ports?.[0],reply=value=>{try{port?.postMessage(value)}catch{}};
 if(data?.type==='generation-status'){
  if(!port||!fromOwnWindow(e))return;
  e.waitUntil(clientRecord(e.source.id)
   .then(rec=>reply({schemaVersion:1,worker:BUILD_ID,client:rec?.gen??null}),
    ()=>reply({status:'unavailable'})));
  return;
 }
 if(data?.type==='client-state'){
  if(!fromOwnWindow(e)||!['play','safe'].includes(data.state))return;
  e.waitUntil(setClientState(e.source.id,data.state).then(()=>reply({status:'ok'}),()=>reply({status:'unavailable'})));
  // Screen changes are also collection points, so a long-lived window does not delay clean-up.
  if(data.state==='safe'&&(collectAgain||Date.now()-lastCollect>30000))e.waitUntil(collect());
  return;
 }
 if(data?.type==='generation-activate'){
  if(!port)return;
  if(!fromOwnWindow(e)){reply({status:'refused'});return}
  e.waitUntil((async()=>{
   if(self.serviceWorker&&self.serviceWorker.state!=='installed'){reply({status:'not-waiting',worker:BUILD_ID});return}
   const b=await blockers(e.source.id);
   if(b.length){reply({status:'blocked',windows:b.length});return}
   // Final acceptance (direct upgrade G3 -> this build, Chromium): only the FIRST skipWaiting() of a waiting
   // worker starts its activation, and one requested while the previous worker is still serving the window's
   // boot loads stays pending until a later navigation, which can stall. Windows of this generation ask once,
   // after their loads have settled (settled:true). Windows of earlier generations (G3, G4) ask at boot and
   // repeat while the answer is 'activating': for them the activation starts 1.5 s after the window's first
   // request, once its boot loads are over, and only if that window is still open and nothing blocks it.
   if(data.settled!==true){
    const id=e.source.id;reply({status:'activating',worker:BUILD_ID});
    if(earlyActivation.has(id))return;earlyActivation.add(id);
    await new Promise(r=>setTimeout(r,1500));earlyActivation.delete(id);
    if(self.serviceWorker&&self.serviceWorker.state!=='installed')return;
    if(!await self.clients.get(id)||(await blockers(id)).length)return;
    self.skipWaiting();return;
   }
   // The window waits until it is controlled by this worker (see generation-client.js).
   reply({status:'activating',worker:BUILD_ID});
   // Requested outside the message event: Chromium does not activate a worker that asked while it was
   // still handling an event from a window of the previous worker.
   setTimeout(()=>{self.skipWaiting()},50);
  })().catch(()=>reply({status:'unavailable'})));return;
 }
 // G1.7 Emergency recovery, scoped: re-verify and refill this worker's own generation (idempotent
 // install). Never touches player data, other generations in use, or unrelated caches.
 if(data?.type==='generation-repair'){
  if(!port)return;
  if(!fromOwnWindow(e)||e.source.visibilityState!=='visible'){reply({status:'refused'});return}
  if(storageJob||autoJob||manualJob){reply({status:'busy'});return}
  storageJob=(async()=>{const n=await caches.open(VERSION);await n.delete(COMPLETE);contexts.delete(BUILD_ID);await install();return {status:'ok',worker:BUILD_ID}})()
   .then(reply,err=>reply({status:'failed',reason:String(err?.message??err).slice(0,120)})).finally(()=>{storageJob=null});
  e.waitUntil(storageJob);return;
 }
 if(data?.type==='generation-diagnostics'){if(!port)return;e.waitUntil(diagnostics().then(reply,()=>reply({status:'unavailable'})));return}
 // Explicit owner download is paged by the visible app. A closed/suspended page
 // cannot trigger a second batch; previously verified files survive reopening.
 if(data?.type==='smart-cancel'){if(e.source?.id&&e.source.id===autoOwner)autoAbort?.abort();reply({status:'ok'});return;}
 const group=data?.group??'library';if(group!=='library'&&group!=='full'&&!WORLD_IDS.has(group))return;
 // A world shell (precached) asks whether its own pack is complete on this device, so it can tell the player
 // plainly when the world cannot be played offline yet instead of rendering a half-loaded page.
 if(data?.type==='world-status'){
  if(!port)return;
  if(!fromOwnWindow(e)||!WORLD_IDS.has(group)){reply({status:'refused'});return}
  e.waitUntil((async()=>{
   const keys=new Set((await (await caches.open(PRELOAD)).keys()).map(r=>r.url));
   const s=librarySnapshot(await worldPlan(group),keys);
   reply({status:'ok',group,complete:s.missing.length===0,missingCount:s.missing.length,probe:s.missing[0]?.path??null});
  })().catch(()=>reply({status:'unavailable'})));return;
 }
 if(data?.type==='storage-diagnostics'){
  if(!port||!fromOwnWindow(e))return;
  e.waitUntil(storageDiagnostics(e.source.id).then(reply,error=>reply(storageFailure(error,'diagnostics-failed'))));return;
 }
 if(data?.type==='storage-overview'){
  if(!port)return;
  if(storageJob||autoJob||manualJob){reply({status:'busy'});return;}
  storageJob=storageOverview().then(reply,error=>reply(storageFailure(error,'overview-read-failed'))).finally(()=>{storageJob=null});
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
  e.waitUntil(libraryStatus(group).then(s=>reply(publicLibraryState(s)),error=>reply(storageFailure(error,'inventory-read-failed'))));
  return;
 }
 if(data?.type==='library-offline-batch'){
  if(!port)return;
  if(group==='full'&&(!fromOwnWindow(e)||e.source.visibilityState!=='visible')){reply({status:'refused'});return;}
  if(autoJob||manualJob||storageJob){reply({status:'busy'});return}
  manualJob=libraryBatch(group,data?.mode,data?.progress===true?s=>{try{port.postMessage({event:'progress',state:s})}catch{}}:undefined).then(reply,error=>reply(storageFailure(error,'download-failed'))).finally(()=>{manualJob=null});
  e.waitUntil(manualJob);return;
 }
 if(data?.type!=='smart-prefetch'||!Array.isArray(data.ids)||data.ids.length>2||!data.ids.every(x=>typeof x==='string'&&/^pz_[a-z0-9_]+$/.test(x)))return;
 if(autoJob||manualJob||storageJob){reply({status:'busy'});return}
 autoOwner=e.source?.id??null;autoAbort=new AbortController();
 autoJob=smartPrefetch(data.ids,autoAbort.signal).then(reply,()=>reply({status:'unavailable'})).finally(()=>{autoJob=null;autoOwner=null;autoAbort=null});
 e.waitUntil(autoJob);
});
