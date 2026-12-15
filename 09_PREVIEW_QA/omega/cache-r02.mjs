// Exercise shipped worker code, with an in-memory CacheStorage across two VM lifetimes.
import vm from 'node:vm';
import assert from 'node:assert/strict';
import {readFileSync as read} from 'node:fs';
const scope='https://omega.test/',db=new Map(),caches={async open(k){
 if(!db.has(k)){const m=new Map();db.set(k,{async put(url,r){m.set(String(url),r.clone())},async match(url){return m.get(String(url))?.clone()}})}
 return db.get(k)
}};
let attempts=0,bad=false;
function boot(){
 return vm.runInNewContext(read('sw.js','utf8')+'\n;({BUILD_ID,VERSION,PRELOAD,COMPLETE,GEN_PIN,PIN,WORLD_PIN,serveGeneration,storeVerified,matches,context,availableFor})',{
 self:{registration:{scope},addEventListener(){},navigator:{storage:{estimate:async()=>({usage:900,quota:1000})}}},
 caches,location:scope,URL,Headers,Request,Response,crypto,AbortController,console,fetch:async()=>{attempts++;if(bad)return new Response('bad update');throw Error('offline')}
 })
}
let a=boot(),n=await caches.open(a.VERSION),v=await caches.open(a.PRELOAD);
await n.put(a.COMPLETE,new Response('1'));
for(const [k,p,c] of [[a.GEN_PIN,'GENERATION_MANIFEST.json',n],[a.PIN,'04_PUZZLES/PACKAGE_MANIFESTS.json',v],[a.WORLD_PIN,'03_APPLICATION/content/WORLD_OFFLINE_MANIFEST.json',v]])await c.put(k,new Response(read(p)));
const paths=['042/assets/r10/turn_01.m4a','062/assets/identity_clear.webp','041/assets/r05/stamp.webp','062/stage-view.mjs'].map(p=>'04_PUZZLES/dragonwar1/'+p);
for(const p of paths){
 const f=(await a.context(a.BUILD_ID)).entries.get(scope+p),r=new Response(read(p));
 assert(await a.matches(r,f));await a.storeVerified(v,scope+p,f,r)
}
a=boot();
const serve=(p,headers={})=>a.serveGeneration({request:new Request(scope+p,{headers}),waitUntil(){throw Error('unexpected write')}},a.BUILD_ID);
for(const p of paths)assert.deepEqual(Buffer.from(await (await serve(p)).arrayBuffer()),read(p));
const part=await serve(paths[0],{Range:'bytes=2-11'});assert.equal(part.status,206);assert.deepEqual(Buffer.from(await part.arrayBuffer()),read(paths[0]).subarray(2,12));
assert.equal(attempts,0);assert.equal(await a.availableFor(10),false);
const p=paths[0],f=(await a.context(a.BUILD_ID)).entries.get(scope+p);
bad=true;assert.equal((await serve(p+'?__ml_recover='+f.sha256)).status,409);
bad=false;assert.deepEqual(Buffer.from(await (await serve(p)).arrayBuffer()),read(p));
assert.equal((await serve('04_PUZZLES/dragonwar1/042/driver.mjs')).status,504);
console.log('PASS worker VM restart, 4 exact offline hits, audio range 206, low space, rejected 409 update, retained bytes, missing 504')
