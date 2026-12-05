// TITAN R04.12–R04.14 Node tests.
import test from 'node:test';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {createPackageReader} from '../02_CORE/package-reader.js';
import {createPackageSlot} from '../02_CORE/package-slot.js';
import {createPackageManager,compatible} from '../02_CORE/package-manager.js';
import {lintPackageCss,createFaultBoundary} from '../02_CORE/isolation.js';
import {createOfflineCache,cacheName} from '../02_CORE/offline-cache.js';

const enc=s=>new TextEncoder().encode(s),sha=b=>createHash('sha256').update(b).digest('hex');
function pkg(version,files,id='pz_pipes'){const bytes=new Map(Object.entries(files).map(([p,s])=>[p,enc(s)]));return {bytes,manifest:{schemaVersion:1,id,version,entry:'driver.mjs',files:[...bytes].map(([path,b])=>({path,sha256:sha(b),bytes:b.byteLength})),levels:[{id:'story',revision:'r1',mode:'story',difficulty:8,data:'story.json'}]}}}
const P1=()=>pkg('v1',{'driver.mjs':'1','story.json':'{}'}),P2=()=>pkg('v2',{'driver.mjs':'2','story.json':'{}','bg.png':'B'});
function reader({manifest,bytes},{failAt}={}){let n=0;return createPackageReader(manifest,'https://pkg.test/',{fetcher:async url=>{if(failAt!==undefined&&n++===failAt)throw Error('network lost');return new Response(bytes.get(url.slice('https://pkg.test/'.length)))}})}
const mem=()=>{const m=new Map();return {m,getItem:k=>m.get(k)??null,setItem:(k,v)=>m.set(k,String(v))}};

test('R04.12 compatibility matrix gates core API major/minor',()=>{
 assert.equal(compatible({coreApi:1}).ok,true);assert.equal(compatible({coreApi:2}).ok,false);assert.equal(compatible({coreApi:1,minMinor:9}).ok,false);assert.equal(compatible({}).ok,false);
});
test('R04.12 activation needs an owner approval record; protected and disabled packages are refused',async()=>{
 const pm=createPackageManager({storage:mem()}),slot=await createPackageSlot({initial:P1().manifest,approved:['pz_pipes@v2']});
 pm.register(slot,{coreApi:1});await slot.stage(P2().manifest,reader(P2()));
 assert.equal(pm.activate('pz_pipes',{}).status,'refused');
 assert.equal(pm.activate('pz_pipes',{approval:{revision:'pz_pipes@v2',by:'engineer',reference:'x'}}).status,'refused');
 pm.protect('pz_pipes');const approval={revision:'pz_pipes@v2',by:'owner',reference:'release-note-1'};
 assert.equal(pm.activate('pz_pipes',{approval}).reason,'protected package');
 pm.disable('pz_pipes','fault seen on device');assert.equal(pm.activate('pz_pipes',{approval:{...approval,overrideProtected:true}}).reason,'package disabled');
 pm.enable('pz_pipes');assert.equal(pm.activate('pz_pipes',{approval:{...approval,overrideProtected:true}}).status,'active');
 assert.equal(pm.matrix()[0].active,'v2');assert.equal(pm.rollback('pz_pipes','owner request').status,'active');assert.equal(pm.matrix()[0].active,'v1');
 assert(pm.changelog().some(e=>e.event==='rollback-requested'));
});
test('R04.12 incompatible packages are auto-disabled and the loader guard refuses new sessions',async()=>{
 const storage=mem(),pm=createPackageManager({storage}),slot=await createPackageSlot({initial:P1().manifest});
 assert.equal(pm.register(slot,{coreApi:2}).ok,false);assert.equal(pm.isEnabled('pz_pipes'),false);assert.equal(pm.enable('pz_pipes'),false);
 await assert.rejects(pm.guard('pz_pipes',async()=>({}))(),/package disabled/);
 const again=createPackageManager({storage});assert.equal(again.persistence(),'ok');
});
test('R04.13 package CSS may not style the page outside its root',()=>{
 assert.equal(lintPackageCss(':host{display:block}.board .cell{color:red}@keyframes pulse{from{opacity:0}to{opacity:1}}@media (max-width:400px){.board{gap:2px}}').pass,true);
 for(const bad of ['body{margin:0}',':root{--x:1}','html,body{height:100%}','.a, body .b{x:1}','*{box-sizing:border-box}','@import url("https://cdn.test/x.css");','@media (min-width:1px){html{font-size:20px}}'])assert.equal(lintPackageCss(bad).pass,false,bad);
});
test('R04.13 fault boundary contains an engine exception and records it',()=>{
 const nodes=[];const doc={createElement:t=>({tag:t,append(...c){this.children=(this.children||[]).concat(c)},setAttribute(){},children:[]})};
 const target={ownerDocument:doc,append:n=>nodes.push(n)};const seen=[];
 const fb=createFaultBoundary({target,onFault:r=>seen.push(r)});
 assert.equal(fb.run('dispatch',()=>7).value,7);
 assert.equal(fb.run('dispatch',()=>{throw Error('engine bug')},{exit(){}}).ok,false);
 assert.equal(fb.state,'FAULTED');assert.equal(seen[0].message,'engine bug');assert.equal(nodes.length,1);
 assert.equal(fb.run('dispatch',()=>1).reason,'faulted');
});

// Minimal CacheStorage double for Node; the browser test uses the real one.
function fakeCaches(){const all=new Map();return {all,async has(n){return all.has(n)},async open(n){if(!all.has(n))all.set(n,new Map());const c=all.get(n);return {async put(u,r){c.set(u,new Uint8Array(await r.arrayBuffer()))},async match(u){return c.has(u)?new Response(c.get(u)):undefined}}},async delete(n){return all.delete(n)},async keys(){return [...all.keys()]}}}
test('R04.14 offline install is verified and atomic; partial installs leave nothing behind',async()=>{
 const caches=fakeCaches(),oc=createOfflineCache({caches});
 assert.equal((await oc.install(reader(P2(),{failAt:1}))).status,'failed');assert.deepEqual(await oc.list(),[]);assert.equal((await oc.availability(P2().manifest)).available,false);
 assert.equal((await oc.install(reader(P2()))).status,'installed');assert.equal((await oc.availability(P2().manifest)).available,true);
 assert.equal(new TextDecoder().decode(await oc.read(P2().manifest,'bg.png')),'B');
 caches.all.get(cacheName('pz_pipes','v2')).set('https://offline.mindlab6.invalid/pz_pipes/v2/bg.png',enc('X'));
 assert.equal((await oc.availability(P2().manifest)).reason,'corrupt bg.png');await assert.rejects(oc.read(P2().manifest,'bg.png'),/corrupt/);
});
test('R04.14 retire keeps active and rollback revisions, defers while a session is open and ignores foreign caches',async()=>{
 const caches=fakeCaches(),oc=createOfflineCache({caches});await caches.open('another-app-cache');
 for(const v of ['v1','v2','v3'])await oc.install(reader(pkg(v,{'driver.mjs':v,'story.json':'{}'})));
 assert.equal((await oc.retire('pz_pipes',{keep:['v3','v2'],openSessions:1})).status,'deferred');
 const r=await oc.retire('pz_pipes',{keep:['v3','v2']});assert.deepEqual(r.removed,[cacheName('pz_pipes','v1')]);
 assert(caches.all.has('another-app-cache'));await assert.rejects(oc.retire('pz_pipes',{keep:[]}));
});
