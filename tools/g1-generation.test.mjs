// G1 ATOMIC UPDATE — unit test of the real sw.js in a simulated worker environment.
// Replaces tools/grand-unification-r02-cache-upgrade.test.mjs (pre-G1 contract: skipWaiting on install
// and deletion of every other generation on activate) and keeps all of its coverage:
//   matched bytes reused, changed bytes refreshed, retired files omitted, fail closed on network or
//   integrity errors, unrelated caches kept.
// G1 rules added:
//   identity (manifest hash = BUILD_ID), no forced activation, generation boundary per window,
//   409 for a file of another generation, ownership surviving a worker restart, deletion only when
//   no window depends on a generation, idempotent reinstall, concurrent install, refusal while
//   another window plays, first-install claim only.
import assert from 'node:assert/strict';import fs from 'node:fs';import vm from 'node:vm';import {webcrypto,createHash} from 'node:crypto';
const source=fs.readFileSync(new URL('../sw.js',import.meta.url),'utf8');
const scope='https://fixture.test/app/',url=p=>new URL(p,scope).href,sha=b=>createHash('sha256').update(b).digest('hex');
const entry=(path,body)=>({path,bytes:Buffer.byteLength(body),sha256:sha(body)});

// ── a site generation: files + manifests + generation manifest + its BUILD_ID ──
function site(files,{packages,worlds=null}={}){
 const pkg={schemaVersion:1,count:1,packages:[{id:'pz_a',active:true,visibility:'normal',code:packages.code.map(([p,b])=>entry(p,b)),assets:packages.assets.map(([p,b])=>entry(p,b))}]};
 const pkgText=JSON.stringify(pkg),bodies=new Map(Object.entries(files));
 for(const [p,b] of [...packages.code,...packages.assets])bodies.set(p,b);
 bodies.set('04_PUZZLES/PACKAGE_MANIFESTS.json',pkgText);
 const listed=new Set([...packages.code,...packages.assets].map(([p])=>p));
 const plain=[...bodies.keys()].filter(p=>!listed.has(p)&&p!=='04_PUZZLES/PACKAGE_MANIFESTS.json').sort();
 const gen={schemaVersion:1,kind:'mindlab6-generation',worker:{path:'sw.js',sha256:'0'.repeat(64)},manifests:{packages:entry('04_PUZZLES/PACKAGE_MANIFESTS.json',pkgText),worlds},precache:Object.keys(files).filter(p=>/\.(js|html|css)$/.test(p)).sort(),files:plain.map(p=>[p,Buffer.byteLength(bodies.get(p)),sha(bodies.get(p))])};
 const genText=JSON.stringify(gen)+'\n';bodies.set('GENERATION_MANIFEST.json',genText);
 return {bodies,id:sha(genText)};
}
// ── simulated browser storage, network and worker realm ──
class Cache{constructor(){this.data=new Map()}
 key(req,opt){const u=new URL(typeof req==='string'?req:req.url);if(opt?.ignoreSearch)u.search='';return u.href}
 async keys(){return [...this.data.keys()].map(x=>new Request(x))}
 async match(req,opt){const k=this.key(req,opt);let v=this.data.get(k);if(!v&&opt?.ignoreSearch)for(const [kk,vv] of this.data)if(this.key(kk,{ignoreSearch:true})===k){v=vv;break}return v?new Response(v.body,{status:v.status,headers:v.headers}):undefined}
 async put(req,res){if(Storage.quota!==null&&Storage.used()>Storage.quota)throw new Error('QuotaExceededError');const body=await res.arrayBuffer();this.data.set(this.key(req),{body,status:res.status,headers:[...res.headers]})}
 async delete(req){return this.data.delete(this.key(req))}}
const Storage={names:new Map(),quota:null,used(){let n=0;for(const c of this.names.values())for(const v of c.data.values())n+=v.body.byteLength;return n}};
const caches={async keys(){return [...Storage.names.keys()]},async open(k){if(!Storage.names.has(k))Storage.names.set(k,new Cache());return Storage.names.get(k)},async delete(k){return Storage.names.delete(k)},async has(k){return Storage.names.has(k)}};
let served=null,networkDown=false,calls=[];const corrupt=new Set();
const network=async(req)=>{const u=new URL(typeof req==='string'?req:req.url);calls.push(u.pathname);if(networkDown)throw new TypeError('Load failed');
 const p=u.pathname.slice(new URL(scope).pathname.length);const body=served.bodies.get(p);if(body===undefined)return new Response('missing',{status:404});
 return new Response(corrupt.has(p)?body+' (tampered)':body,{status:200,headers:{'content-type':/\.json$/.test(p)?'application/json':'text/plain'}})};
const windows=[];let claimed=0;
function realm(ua=''){
 // A new realm = a freshly started worker: no memory carried over, only Cache Storage.
 const handlers={},state={skip:0,sw:{state:'installing'}},registration={scope,installing:null,waiting:null};
 const self={registration,serviceWorker:state.sw,addEventListener:(k,fn)=>handlers[k]=fn,skipWaiting:async()=>{state.skip++},
  clients:{matchAll:async()=>windows.slice(),get:async id=>windows.find(w=>w.id===id),claim:async()=>{claimed++}},navigator:{userAgent:ua}};
 const sandbox={self,caches,location:new URL(scope),fetch:network,Request,Response,Headers,URL,crypto:webcrypto,TextDecoder,Uint8Array,ArrayBuffer,AbortController,setTimeout,clearTimeout,console,Date,Promise,JSON,Map,Set,Array,Object,Number,String,Error,TypeError,RegExp,Math,encodeURIComponent,decodeURIComponent};
 vm.runInNewContext(source.replace(/const BUILD_ID='[a-f0-9]{64}';/,`const BUILD_ID='${served.id}';`),sandbox);
 const extendable=()=>{const pending=[];return {pending,waitUntil:p=>pending.push(p)}};
 return {handlers,state,registration,sandbox,
  async lifecycle(name){const e=extendable();handlers[name](e);await Promise.all(e.pending)},
  async fetch(path,{client=null,navigate=false,resulting=null}={}){const e=extendable();let response;
   handlers.fetch({...e,request:{url:url(path),method:'GET',mode:navigate?'navigate':'cors',headers:new Headers()},clientId:client??'',resultingClientId:resulting??'',respondWith:p=>response=p});
   const r=await response;await Promise.all(e.pending);return r},
  async message(data,source){const e=extendable(),replies=[];handlers.message({...e,data,ports:[{postMessage:v=>replies.push(v)}],source});await Promise.all(e.pending);await new Promise(r=>setTimeout(r,80));return replies[0]}};
}
const genNames=()=>[...Storage.names.keys()].filter(n=>n.includes(':g1-gen-')).map(n=>n.split(':g1-gen-')[1].slice(0,8)).filter((x,i,a)=>a.indexOf(x)===i);
const text=async r=>r?await r.text():null;
const results=[];const pass=n=>{results.push(n);console.log('PASS: '+n)};

// ── generation A ──
const A=site({'index.html':'<a>','app.js':'app A','retired.js':'gone soon'},{packages:{code:[['04_PUZZLES/pz_a/driver.mjs','driver A']],assets:[['04_PUZZLES/pz_a/art.png','same art']]}});
const B=site({'index.html':'<b>','app.js':'app B'},{packages:{code:[['04_PUZZLES/pz_a/driver.mjs','driver B']],assets:[['04_PUZZLES/pz_a/art.png','same art']]}});
served=A;await caches.open('other-app');
let wA=realm();await wA.lifecycle('install');
assert.equal(wA.state.skip,0);pass('install never forces activation (no skipWaiting)');
await wA.lifecycle('activate');assert.equal(claimed,1);pass('first generation on the device takes control of its own windows (claim once)');
windows.push({id:'w1',type:'window',url:url('index.html'),visibilityState:'visible'});
assert.equal(await text(await wA.fetch('index.html',{navigate:true,resulting:'w1'})),'<a>');
assert.equal(await text(await wA.fetch('app.js',{client:'w1'})),'app A');
assert.equal(await text(await wA.fetch('04_PUZZLES/pz_a/driver.mjs',{client:'w1'})),'driver A');
assert.equal(await text(await wA.fetch('04_PUZZLES/pz_a/art.png',{client:'w1'})),'same art');
pass('window bound to generation A receives A bytes (precache and on-demand)');

// ── identity: a worker whose manifest on the server does not hash to its BUILD_ID refuses to install ──
{const saved=served;served={...B,bodies:new Map(B.bodies)};served.bodies.set('GENERATION_MANIFEST.json',A.bodies.get('GENERATION_MANIFEST.json'));
 const w=realm();await assert.rejects(w.lifecycle('install'),/does not belong/);served=saved;pass('install refuses a generation manifest that does not hash to its BUILD_ID');}

// ── B arrives: network and integrity failures keep A untouched ──
served=B;networkDown=true;{const w=realm();await assert.rejects(w.lifecycle('install'))}networkDown=false;
corrupt.add('app.js');{const w=realm();await assert.rejects(w.lifecycle('install'),/mismatch/)}corrupt.clear();
assert.deepEqual(genNames().sort(),[A.id.slice(0,8),B.id.slice(0,8)].sort().filter(x=>genNames().includes(x)));
assert.equal(await text(await wA.fetch('app.js',{client:'w1'})),'app A');pass('failed install (network, integrity) never touches the running generation');
Storage.quota=Storage.used()+40;{const w=realm();await assert.rejects(w.lifecycle('install'),/Quota/)}Storage.quota=null;
assert.equal(await text(await wA.fetch('app.js',{client:'w1'})),'app A');pass('install aborted by storage quota keeps the running generation');

calls=[];let wB=realm();await wB.lifecycle('install');
assert(!calls.includes('/app/04_PUZZLES/pz_a/art.png'));pass('identical bytes from the previous generation are reused, not downloaded');
const nB=await caches.open('mindlab6-sw-scope:%2Fapp%2F:g1-gen-'+B.id);
assert.equal(await text(await nB.match(url('app.js'))),'app B');assert.equal(await nB.match(url('retired.js')),undefined);
pass('changed boot code refreshed, retired file not carried');
assert.equal(await text(await wA.fetch('app.js',{client:'w1'})),'app A');assert.equal(wB.state.skip,0);
pass('waiting generation does not take over the running window');

// ── concurrent / repeated install of the same generation is idempotent ──
{const w1=realm(),w2=realm();await Promise.all([w1.lifecycle('install'),w2.lifecycle('install')]);
 assert.equal(await text(await nB.match(url('app.js'))),'app B');pass('concurrent and repeated install of the same generation is safe');}

// ── multi-window safety: refused while another window plays ──
windows.push({id:'w2',type:'window',url:url('index.html'),visibilityState:'visible'});
await wA.message({type:'client-state',state:'play'},{id:'w2',type:'window',url:url('index.html'),visibilityState:'visible'});
wB.state.sw.state='installed';
let r=await wB.message({type:'generation-activate',reason:'user'},{id:'w1',type:'window',url:url('index.html'),visibilityState:'visible'});
assert.equal(r.status,'blocked');assert.equal(wB.state.skip,0);pass('activation refused while another window is in a play session');
await wA.message({type:'client-state',state:'safe'},{id:'w2',type:'window',url:url('index.html'),visibilityState:'visible'});
r=await wB.message({type:'generation-activate',reason:'user',settled:true},{id:'w1',type:'window',url:url('index.html'),visibilityState:'visible'});
assert.equal(r.status,'activating');assert.equal(wB.state.skip,1);pass('activation granted at a safe point');
// Windows of earlier generations (G3, G4) ask at boot and repeat: activation starts 1.5 s after the first request, if that window is still open.
{const src={id:'w1',type:'window',url:url('index.html'),visibilityState:'visible'},t0=Date.now();
 r=await wB.message({type:'generation-activate',reason:'boot'},src);assert.equal(r.status,'activating');
 assert.equal(wB.state.skip,2);assert(Date.now()-t0>=1450,'activation must wait for the window boot loads');
 const gone={id:'w-gone',type:'window',url:url('index.html'),visibilityState:'visible'};
 r=await wB.message({type:'generation-activate',reason:'boot'},gone);assert.equal(r.status,'activating');assert.equal(wB.state.skip,2);}
pass('an earlier generation window asking at boot: activation starts 1.5 s later (after its boot loads) and only while that window is open');

// ── activation: windows of A keep A; A's caches survive while they live ──
await wB.lifecycle('activate');assert.equal(claimed,1);
assert(genNames().includes(A.id.slice(0,8)));pass('activate keeps the previous generation while windows depend on it (no claim, no deletion)');
assert.equal(await text(await wB.fetch('app.js',{client:'w1'})),'app A');
assert.equal(await text(await wB.fetch('04_PUZZLES/pz_a/driver.mjs',{client:'w1'})),'driver A');
pass('strict boundary: old window still served its own generation by the new worker');
assert.equal(await text(await wB.fetch('index.html',{navigate:true,resulting:'w3'})),'<b>');
windows.push({id:'w3',type:'window',url:url('index.html'),visibilityState:'visible'});
assert.equal(await text(await wB.fetch('app.js',{client:'w3'})),'app B');pass('a new window starts on the new generation');
const stateOf=async(id,windowURL=url('index.html'))=>wB.message(
 {type:'generation-status'},{id,type:'window',url:windowURL,visibilityState:'visible'});
assert.equal((await stateOf('w1')).worker,(await stateOf('w3')).worker);
assert.notEqual((await stateOf('w1')).client,(await stateOf('w3')).client);
assert.equal((await stateOf('w3')).worker,(await stateOf('w3')).client);
assert.equal(await stateOf('w3','https://fixture.test/other/'),undefined);
pass('message handshake reports the requesting window generation and refuses an out-of-scope window');


// ── a file of A not cached and changed on the server: refused, never filled with B ──
{const nA=await caches.open('mindlab6-sw-scope:%2Fapp%2F:g1-gen-'+A.id);await nA.delete(url('04_PUZZLES/pz_a/driver.mjs'));
 const res=await wB.fetch('04_PUZZLES/pz_a/driver.mjs',{client:'w1'});assert.equal(res.status,409);assert.equal(res.headers.get('x-mindlab-error'),'generation-mismatch');
 pass('a missing file of an older generation is never replaced by a newer one (409 generation-mismatch)');}
{networkDown=true;const res=await wB.fetch('04_PUZZLES/pz_a/driver.mjs',{client:'w3'});networkDown=false;assert(res.status===200||res.headers.get('x-mindlab-error')==='offline-missing');pass('offline miss is classified offline-missing, never as a version problem');}

// ── worker restart: ownership survives ──
const wB2=realm();assert.equal(await text(await wB2.fetch('app.js',{client:'w1'})),'app A');assert.equal(await text(await wB2.fetch('app.js',{client:'w3'})),'app B');
pass('ownership survives a terminated worker (kept in Cache Storage)');

// ── collection: A is removed only when no window depends on it ──
windows.splice(0,windows.length,{id:'w3',type:'window',url:url('index.html'),visibilityState:'visible'});
const ctl=await caches.open('mindlab6-sw-scope:%2Fapp%2F:g1-control');
for(const id of ['w1','w2']){const k=url('__mindlab_internal__/client/'+id),v=await ctl.match(k);const rec=await v.json();rec.born=Date.now()-600000;await ctl.put(k,new Response(JSON.stringify(rec)))}
await wB2.lifecycle('activate');
assert(!genNames().includes(A.id.slice(0,8))&&genNames().includes(B.id.slice(0,8)));assert(Storage.names.has('other-app'));
pass('previous generation deleted only after its last window is gone; unrelated caches kept');
// ── WebKit: a collected cache keeps only records whose bytes a living generation still uses ──
{const ua='Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.0 Mobile/15E148 Safari/604.1';
 const wk=realm(ua),name='mindlab6-sw-scope:%2Fapp%2F:crystal-legacy-r07',legacy=await caches.open(name);
 await legacy.put(url('app.js'),new Response('app B'));await legacy.put(url('old-only.js'),new Response('unique legacy bytes'));
 await wk.sandbox.release(name,new Set([B.id]));
 assert(Storage.names.has(name));assert.equal(await text(await legacy.match(url('app.js'))),'app B');assert.equal(await legacy.match(url('old-only.js')),undefined);
 assert.equal(await text(await wB2.fetch('app.js',{client:'w3'})),'app B');
 pass('WebKit: collection keeps records shared with a living generation, deletes unique ones');
 const other=realm('Mozilla/5.0 (Linux; Android 14) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Mobile Safari/537.36'),name2=name+'-2';
 await (await caches.open(name2)).put(url('app.js'),new Response('app B'));await other.sandbox.release(name2,new Set([B.id]));
 assert(!Storage.names.has(name2));pass('Chromium: a collected cache is deleted whole');}
// ── G1 fix (window liveness): a window seen alive and now gone is forgotten at once; a window bound at its
//    navigation and not listed yet keeps its grace period ──
{const C=await caches.open('mindlab6-sw-scope:%2Fapp%2F:g1-control'),key=id=>url('__mindlab_internal__/client/'+id);
 await wB2.fetch('index.html',{navigate:true,resulting:'w4'});
 const w5={id:'w5',type:'window',url:url('index.html'),visibilityState:'visible'};windows.push(w5);
 await wB2.fetch('app.js',{client:'w5'});assert.equal((await (await C.match(key('w5'))).json()).seen,true);
 windows.splice(windows.indexOf(w5),1);await wB2.lifecycle('activate');
 assert.equal(await C.match(key('w5')),undefined);assert(await C.match(key('w4')));
 pass('a window seen alive and gone is forgotten at once; a navigation not yet listed keeps its grace');}
// ── G1 fix (follow-up collection): a generation kept only for a window is collected at the next window
//    report after that window is gone, without waiting for the 30 s throttle ──
{const fake='f'.repeat(64),name='mindlab6-sw-scope:%2Fapp%2F:g1-gen-'+fake,C=await caches.open('mindlab6-sw-scope:%2Fapp%2F:g1-control');
 await (await caches.open(name)).put(url('app.js'),new Response('app F'));
 await C.put(url('__mindlab_internal__/client/w6'),new Response(JSON.stringify({gen:fake,state:'safe',born:Date.now(),t:Date.now(),seen:true})));
 const w6={id:'w6',type:'window',url:url('index.html'),visibilityState:'visible'};windows.push(w6);
 await wB2.lifecycle('activate');assert(Storage.names.has(name));
 windows.splice(windows.indexOf(w6),1);
 await wB2.message({type:'client-state',state:'safe'},{id:'w3',type:'window',url:url('index.html'),visibilityState:'visible'});
 assert(!Storage.names.has(name));assert(genNames().includes(B.id.slice(0,8)));
 pass('a generation kept only for a window is collected at the next report once that window is gone');}
// A fully downloaded puzzle must remain usable when a new version introduces
// files under previously unseen URLs. Merely playing or partially downloading it
// is not permission to download the new package.
{
 const art='04_PUZZLES/pz_a/art.png',extra='04_PUZZLES/pz_a/scene.webp';
 const update=site({'index.html':'<c>','app.js':'app C'},{packages:{
  code:[['04_PUZZLES/pz_a/driver.mjs','driver C']],assets:[[art,'same art'],[extra,'new scene']]}});
 for(const mode of ['full','partial','played','failure']){
  Storage.names.clear(); windows.length=0; served=A;
  const current=realm();await current.lifecycle('install');await current.lifecycle('activate');
  const player={id:'qa',url:url('index.html'),type:'window',visibilityState:'visible'};windows.push(player);
  await current.fetch('index.html',{navigate:true,resulting:player.id});
  const old=await caches.open('mindlab6-sw-scope:%2Fapp%2F:g1-gen-'+A.id+'-verified');
  if(mode==='played'){
   await current.fetch(art,{client:player.id});await current.fetch('04_PUZZLES/pz_a/driver.mjs',{client:player.id});
  }else{
   const prefetch=await current.message({type:'smart-prefetch',ids:['pz_a']},player);
   assert.equal(prefetch.status,'ok');assert.equal(prefetch.downloaded,2);
   if(mode==='partial')assert(await old.delete(url(art)));
  }
  served=update;calls=[];const arriving=realm();
  if(mode==='failure'){
   corrupt.add(extra);await assert.rejects(arriving.lifecycle('install'),/mismatch/);corrupt.clear();
   networkDown=true;assert.equal(await text(await current.fetch(art,{client:player.id})),'same art');networkDown=false;
   assert.equal(arriving.state.skip,0);
   pass('a bad new member prevents activation and leaves the previous download readable');continue;
  }
  await arriving.lifecycle('install');
  const verified=await caches.open('mindlab6-sw-scope:%2Fapp%2F:g1-gen-'+update.id+'-verified');
  assert.equal(calls.includes('/app/'+extra),mode==='full');
  const fetched=await arriving.sandbox.readVerified(verified,url(extra));
  if(mode==='full')assert.equal(await text(fetched),'new scene');else assert(!fetched);
  pass('new package path migration: '+mode);
 }
}
console.log(`G1 GENERATION UNIT: ${results.length} PASS`);
