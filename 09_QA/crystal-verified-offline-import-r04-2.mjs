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

// Offline presentation adapter: only pinned package files, including dynamic art.
const entry='04_PUZZLES/offline-fixture/driver.mjs',html='04_PUZZLES/offline-fixture/template.html',image='04_PUZZLES/offline-fixture/guide.png';
const fixture=new Map([[entry,'export const createDriver=o=>o.verifiedResources;'],[html,'<main>verified</main>'],[image,'PNG fixture']]);
const fixtureCode=[meta(entry,fixture.get(entry))],fixtureAssets=[html,image].map(path=>meta(path,fixture.get(path)));
const fixtureImporter=createVerifiedImporter({baseURL,crypto:webcrypto,isOffline:()=>true,fetcher,cacheStorage:{keys:async()=>[cacheName],match:async(url)=>new Response(fixture.get(new URL(url).pathname.replace(/^\/Dabt\//,'')))}});
const fixtureModule=await fixtureImporter.load({entry,code:fixtureCode,assets:fixtureAssets});
const resources=fixtureModule.createDriver({});
assert.equal(await resources.text(baseURL+html),fixture.get(html));
assert.ok((await resources.url(baseURL+image)).startsWith('data:image/png;base64,'));
assert.equal(resources.has(baseURL+'foreign.png'),false);
await assert.rejects(resources.text(baseURL+'foreign.png'),/outside verified package/);
await assert.rejects(resources.url(baseURL+image,aborted.signal),{name:'AbortError'});
console.log('Verified scoped offline presentation resource transport passed');

const scoped='mindlab6-sw-scope:%2FDabt%2F:fixture-verified',otherScope='mindlab6-sw-scope:%2FOther%2F:fixture-verified';
const a=fixtureAssets[1],aliasKey='png:'+a.bytes+':'+a.sha256,canonical=baseURL+'__mindlab_internal__/media/'+aliasKey;
let mode='valid',foreignReads=0;
const aliasReader=createVerifiedImporter({baseURL,crypto:webcrypto,isOffline:()=>true,fetcher,cacheStorage:{
 keys:async()=>[otherScope,scoped],
 match:async(url,{cacheName})=>{
  if(cacheName!==scoped){foreignReads++;throw Error('foreign cache read')}
  if(url===baseURL+a.path)return new Response(null,{headers:{'x-mindlab-media-key':mode==='wrongAlias'?'png:1:'+'0'.repeat(64):aliasKey}});
  if(url===canonical)return mode==='missing'?undefined:new Response(mode==='corrupt'?'tampered':fixture.get(image));
 }
}});
assert.equal(await aliasReader.verifyAssets({assets:[a]}),1);
for(const bad of ['missing','corrupt','wrongAlias']){mode=bad;await assert.rejects(aliasReader.verifyAssets({assets:[a]}),/offline network blocked/)}
assert.equal(foreignReads,0);
console.log('Native offline canonical asset: valid, missing, corrupt, wrong alias and foreign scope checks passed');
