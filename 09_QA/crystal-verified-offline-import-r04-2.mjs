import assert from 'node:assert/strict';
import {createHash,webcrypto} from 'node:crypto';
import {createVerifiedImporter} from '../02_CORE/verified-import.js';
globalThis.location={href:'https://q3ssem.github.io/Dabt/03_APPLICATION/index.html'};
const content='verified fixture',asset={path:'04_PUZZLES/fixture.txt',bytes:Buffer.byteLength(content),sha256:createHash('sha256').update(content).digest('hex')};
const pkg={assets:[asset]},baseURL='https://q3ssem.github.io/Dabt/',cacheName='mindlab6-sw-fixture-verified';
let network=0,cacheReads=0;
const cacheStorage={keys:async()=>['foreign-cache',cacheName],match:async(url,opts)=>{assert.equal(opts.cacheName,cacheName);assert.equal(url,baseURL+asset.path);cacheReads++;return new Response(content)}};
const fetcher=async()=>{network++;throw Error('offline network blocked')};
const importer=createVerifiedImporter({baseURL,crypto:webcrypto,cacheStorage,fetcher,isOffline:()=>true});
assert.equal(await importer.verifyAssets(pkg),1);assert.equal(network,0);assert.equal(cacheReads,1);
const invalid=createVerifiedImporter({baseURL,crypto:webcrypto,cacheStorage:{...cacheStorage,match:async()=>new Response('tampered bytes!!!')},fetcher,isOffline:()=>true});
await assert.rejects(invalid.verifyAssets(pkg),/offline network blocked/);
const aborted=new AbortController();aborted.abort();await assert.rejects(importer.verifyAssets(pkg,{signal:aborted.signal}),{name:'AbortError'});
const online=createVerifiedImporter({baseURL,crypto:webcrypto,cacheStorage,isOffline:()=>false,fetcher:async(url,o)=>{assert.equal(o.cache,'no-cache');return new Response(content)}});
assert.equal(await online.verifyAssets(pkg),1);assert.equal(cacheReads,1);
console.log('Verified offline bytes, rejection of corrupt cache, abort and online path passed');

const modules=new Map([
 ['04_PUZZLES/offline-dep.mjs','export const number=41;'],
 ['04_PUZZLES/offline-entry.mjs',"import {number} from './offline-dep.mjs';\nexport const answer=number+1;export const source=import.meta.url;"]
]);
const meta=(path,src)=>({path,bytes:Buffer.byteLength(src),sha256:createHash('sha256').update(src).digest('hex')});
const code=[...modules].map(([path,src])=>meta(path,src));
const offlineGraph=createVerifiedImporter({baseURL,crypto:webcrypto,isOffline:()=>true,fetcher,cacheStorage:{keys:async()=>[cacheName],match:async(url)=>new Response(modules.get(new URL(url).pathname.replace(/^\/Dabt\//,'')))}});
const graph=await offlineGraph.load({code,entry:code[1].path});
assert.equal(graph.answer,42);assert.equal(graph.source,baseURL+code[1].path);
console.log('Offline verified data module graph and original import.meta.url passed');
