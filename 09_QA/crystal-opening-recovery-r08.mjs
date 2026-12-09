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
