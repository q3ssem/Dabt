// R04.14 — offline package cache (TITAN). Uses the CacheStorage API (window or service worker).
// - One cache per immutable revision: mindlab6-pkg:<id>@<version>. Never touches other caches.
// - Install = verify every file through the package reader, write into a staging cache, then
//   copy into the final cache. A connection loss leaves no half-installed revision.
// - availability() never claims content is offline unless every manifest file is present and
//   its bytes still match SHA-256.
// - retire() only removes our own cache of a revision that is neither active nor the
//   rollback revision; player saves (localStorage/IndexedDB) are never part of this cache.
import {validatePackage} from './package-contract.js';
const PREFIX='mindlab6-pkg:';
const hex=b=>Array.from(new Uint8Array(b),x=>x.toString(16).padStart(2,'0')).join('');
export const cacheName=(id,version)=>PREFIX+id+'@'+version;
const fileURL=(m,path)=>'https://offline.mindlab6.invalid/'+m.id+'/'+m.version+'/'+path;

export function createOfflineCache({caches=globalThis.caches,crypto=globalThis.crypto}={}){
 if(!caches)throw Error('CacheStorage unavailable');
 return Object.freeze({
  async install(reader,{signal}={}){
   const m=validatePackage(reader.manifest),final=cacheName(m.id,m.version),staging=final+':staging';
   if(await caches.has(final)){const a=await this.availability(m);if(a.available)return {status:'already-installed',files:m.files.length};}
   await caches.delete(staging);
   const tmp=await caches.open(staging);
   try{
    for(const f of m.files){const bytes=await reader.read(f.path,{signal});await tmp.put(fileURL(m,f.path),new Response(bytes,{headers:{'content-length':String(f.bytes),'x-sha256':f.sha256}}));}
    const out=await caches.open(final);
    for(const f of m.files){const r=await tmp.match(fileURL(m,f.path));if(!r)throw Error('staging lost '+f.path);await out.put(fileURL(m,f.path),r);}
    return {status:'installed',files:m.files.length,bytes:m.files.reduce((a,f)=>a+f.bytes,0)};
   }catch(e){await caches.delete(final);return {status:'failed',reason:String(e?.message||e)};}
   finally{await caches.delete(staging);}
  },
  async availability(manifest){
   const m=validatePackage(manifest);
   if(!(await caches.has(cacheName(m.id,m.version))))return {available:false,reason:'not installed'};
   const c=await caches.open(cacheName(m.id,m.version));
   for(const f of m.files){const r=await c.match(fileURL(m,f.path));if(!r)return {available:false,reason:'missing '+f.path};const b=await r.arrayBuffer();if(b.byteLength!==f.bytes||hex(await crypto.subtle.digest('SHA-256',b))!==f.sha256)return {available:false,reason:'corrupt '+f.path};}
   return {available:true};
  },
  async read(manifest,path){const m=validatePackage(manifest),f=m.files.find(x=>x.path===path);if(!f)throw Error('outside manifest');const c=await caches.open(cacheName(m.id,m.version));const r=await c.match(fileURL(m,path));if(!r)throw Error('not available offline');const b=new Uint8Array(await r.arrayBuffer());if(b.byteLength!==f.bytes||hex(await crypto.subtle.digest('SHA-256',b))!==f.sha256)throw Error('offline copy corrupt');return b;},
  async list(){return (await caches.keys()).filter(k=>k.startsWith(PREFIX)&&!k.endsWith(':staging'));},
  // keep = revisions that must stay (active + rollback). Only removes caches of this package id.
  async retire(id,{keep,openSessions=0}){
   if(openSessions>0)return {status:'deferred',removed:[]};
   if(!Array.isArray(keep)||!keep.length)throw Error('keep list required');
   const keepNames=new Set(keep.map(v=>cacheName(id,v))),removed=[];
   for(const k of await caches.keys())if(k.startsWith(PREFIX+id+'@')&&!k.endsWith(':staging')&&!keepNames.has(k)){await caches.delete(k);removed.push(k);}
   return {status:'done',removed};
  }
 });
}
