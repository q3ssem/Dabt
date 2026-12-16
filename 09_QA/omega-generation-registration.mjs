import assert from 'node:assert/strict';
import test from 'node:test';
import { createGenerationClient } from '../03_APPLICATION/generation-client.js';
const setup=(register)=>{
 const changes=[],listeners=[];
 const sw={register,controller:null,addEventListener:name=>listeners.push(name)};
 const win={document:{addEventListener:name=>listeners.push(name)},navigator:{serviceWorker:sw,onLine:true},location:{href:'https://example.test/03_APPLICATION/index.html',protocol:'https:'},performance:{now:()=>0},addEventListener:name=>listeners.push(name)};
 const client=createGenerationClient({win,onChange:x=>changes.push(x)});
 return {client,changes,listeners};
};
test('blocked registration without a handle is non-fatal and starts no update watchers',async()=>{
 const x=setup(async()=>undefined);
 assert.equal((await x.client.start()).mode,'unregistered');
 assert.equal(x.changes.at(-1).lastError,'registration-no-handle');
 assert.deepEqual(x.listeners,[]);
});
test('a rejected registration preserves the normal failure reason',async()=>{
 const x=setup(async()=>{throw new DOMException('denied','SecurityError')});
 assert.equal((await x.client.start()).lastError,'registration-SecurityError');
 assert.deepEqual(x.listeners,[]);
});
test('registered worker still sets listeners and sends update through existing path',async()=>{
 const regEvents=[];let checks=0;
 const x=setup(async()=>({addEventListener:name=>regEvents.push(name),update:async()=>checks++}));
 assert.equal((await x.client.start()).mode,'uncontrolled');
 assert.deepEqual(regEvents,['updatefound']);
 assert.deepEqual(x.listeners,['pageshow','controllerchange','visibilitychange']);
 assert.equal(checks,1);
});
