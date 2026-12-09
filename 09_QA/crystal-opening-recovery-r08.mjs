import assert from 'node:assert/strict';
import {webcrypto,createHash} from 'node:crypto';
import {createVerifiedImporter} from '../02_CORE/verified-import.js';
globalThis.location={href:'https://fixture.example/Dabt/03_APPLICATION/index.html'};
const src='export const ok=1;',path='04_PUZZLES/r08/entry.mjs',entry={path,bytes:Buffer.byteLength(src),sha256:createHash('sha256').update(src).digest('hex')};
const pkg={entry:path,code:[entry],assets:[]};
let calls=[];
const importer=createVerifiedImporter({baseURL:'https://fixture.example/Dabt/',crypto:webcrypto,isOffline:()=>false,fetcher:async(url,opts)=>{calls.push({url,cache:opts.cache});return new Response(url.includes('__ml_recover')?src:'stale')}});
// Node does not support blob module imports; verifyAssets exercises exact same checked transport.
assert.equal(await importer.verifyAssets({assets:[entry]}),1);assert.equal(calls.length,2);assert.ok(calls[1].url.includes(entry.sha256));assert.equal(calls[1].cache,'reload');
calls=[];const corrupt=createVerifiedImporter({baseURL:'https://fixture.example/Dabt/',crypto:webcrypto,isOffline:()=>false,fetcher:async url=>{calls.push(url);return new Response('tampered')}});
await assert.rejects(corrupt.verifyAssets({assets:[entry]}),/integrity failure/);assert.equal(calls.length,2);
console.log('R08 checked recovery PASS: stale response retried, corrupt response rejected');

// A migrated pinned response must carry decoded bytes independently of network metadata.
import vm from 'node:vm';
import {readFileSync} from 'node:fs';
const baseURL='https://fixture.example/Dabt/';
const ctx=vm.createContext({URL,Response,Headers,location:baseURL+'sw.js',self:{registration:{scope:baseURL},addEventListener(){}}});
vm.runInContext(readFileSync(new URL('../sw.js',import.meta.url),'utf8')+'\nthis.independent=independentPinnedResponse;this.store=storeVerified;',ctx);
const oldResponse=new Response(src,{headers:{'content-type':'text/javascript','content-encoding':'gzip','content-length':'999'}});
const detached=await ctx.independent(oldResponse);
assert.equal(await detached.text(),src);assert.equal(detached.url,'');assert.equal(detached.headers.get('content-type'),'text/javascript');assert.equal(detached.headers.get('content-encoding'),null);assert.equal(detached.headers.get('content-length'),null);
let stored;await ctx.store({put:async(url,response)=>{stored=response}},baseURL+path,entry,new Response(src));assert.equal(await stored.text(),src);
console.log('R18 independently materialized verified response PASS');

// R18B: preserve digest-pinned shell dependencies across cache generations.
vm.runInContext('this.eligible=eligibleMigrationRequest;',ctx);
const overlapURL=baseURL+'02_CORE/tone.js',shellOnlyURL=baseURL+'03_APPLICATION/app.js';
const ordinaryURL=baseURL+'04_PUZZLES/dragonwar1/071/driver.mjs';
const required=new Set([overlapURL,shellOnlyURL]),expected=new Map([[overlapURL,{}],[ordinaryURL,{}]]);
const request=url=>({url,method:'GET'});
const eligible=(url,wasVerified,scoped=true)=>ctx.eligible(request(url),{required,expected,wasVerified,scoped});
assert.equal(eligible(overlapURL,true),true);assert.equal(eligible(overlapURL,false),false);
assert.equal(eligible(shellOnlyURL,true),false);assert.equal(eligible(ordinaryURL,true),true);
assert.equal(eligible('https://foreign.example/02_CORE/tone.js',true),false);
assert.equal(eligible(baseURL+'__mindlab_internal__/media/test',true),false);
assert.equal(eligible(overlapURL,true,false),true);
assert.equal(ctx.eligible({url:overlapURL,method:'POST'},{required,expected,wasVerified:true,scoped:true}),false);
console.log('R18B shell/verified overlap migration eligibility PASS');
