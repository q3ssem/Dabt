import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {SaveStore} from '../../02_CORE/save.js';
import {resolveRoute,campaignSection,publicItems} from '../../03_APPLICATION/navigation.js';
import {STAGE_CONFIG,createStagePolicy} from '../../03_APPLICATION/ui/stage-policy.js';
import {createVerifiedImporter} from '../../02_CORE/verified-import.js';
const read=p=>JSON.parse(readFileSync(p)),hash=p=>createHash('sha256').update(readFileSync(p)).digest('hex');
const data=read('03_APPLICATION/content/routes.json'),{packages}=read('04_PUZZLES/PACKAGE_MANIFESTS.json');
assert.equal(resolveRoute('#expeditions',data).page,'expeditions');
assert.equal(resolveRoute('#expeditions/secret',data).page,'home');
const items=publicItems(data,campaignSection(data,STAGE_CONFIG));
assert.equal(items.length,13);assert(!items.some(i=>i.id==='pz_alight'));
let total=0;
for(const {id} of items){
 const c=STAGE_CONFIG[id],p=packages.find(t=>t.id===id);
 const code=p.code.map(f=>{assert.equal(hash(f.path),f.sha256);return readFileSync(f.path,'utf8')}).join('\n');
 assert.equal(resolveRoute('#puzzle/'+id,data).id,id);
 assert.equal(new Set(c.order).size,c.order.length);
 for(const k of c.order){assert(code.includes(k),k);total++}
 const [first,second]=c.order;
 function state(win){
  const s={[c.active]:first,records:{}};
  if(['completed','completedStages'].includes(c.proof))s[c.proof]=win?[first]:[];
  else if(win){s.completed=s.completionProofs=s.proofs={[first]:true};s.records[first]={checked:true,completion:true,proof:true}}
  return c.wrapped?{state:s}:s
 }
 const pol=createStagePolicy(id,state(false));assert.deepEqual(pol.info().available,[first]);
 pol.capture(state(true),false);assert(!pol.info().available.includes(second));
 pol.capture(state(true),true);assert(pol.info().available.includes(second));
 assert.deepEqual(createStagePolicy(id,state(true)).info().available,[first,second]);
}
console.log('PASS public projection, source hashes, ordered identifiers and synthetic unlock/reopen',items.length,total);
const map=new Map(),storage={getItem:k=>map.get(k)??null,setItem:(k,v)=>map.set(k,v)},store=new SaveStore(storage),id='pz_river',key=store.key(id);
map.set(key,'{broken');assert.equal(store.read(id,'v',Boolean).status,'unavailable-or-corrupt');
assert(store.write(id,'v',{a:2}));assert([...map.values()].includes('{broken'));
assert.deepEqual(new SaveStore(storage).read(id,'v',Boolean).state,{a:2});
const prev=map.get(key);storage.setItem=()=>{throw Error('quota')};assert.equal(store.write(id,'v2',{a:3}),false);assert.equal(map.get(key),prev);
console.log('PASS corrupt save, quarantine, reopened store, quota refusal');
globalThis.location={href:'https://localhost/'};
const pkg=packages.find(p=>p.id===id);
let running=0;
const bad=createVerifiedImporter({baseURL:'/',fetcher:async()=>{running++;await new Promise(r=>setTimeout(r,2));running--;return new Response('wrong')}});
await assert.rejects(bad.load(pkg),/integrity/);assert.equal(running,0);
const ctrl=new AbortController(),abort=createVerifiedImporter({baseURL:'/',fetcher:async()=>{ctrl.abort();return new Response('late')}});
await assert.rejects(abort.load(pkg,{signal:ctrl.signal}),{name:'AbortError'});
console.log('PASS rejects corrupt imports and cancelled reads');
const g=read('GENERATION_MANIFEST.json');
assert(readFileSync('sw.js','utf8').includes(hash('GENERATION_MANIFEST.json')));
for(const f of Object.values(g.manifests))assert.equal(hash(f.path),f.sha256);
for(const w of read(g.manifests.worlds.path).worlds){
 assert.equal(w.files.reduce((n,f)=>n+f.bytes,0),w.totalBytes);
 for(const f of w.files.filter(f=>['02_CORE/verified-import.js','03_APPLICATION/app.js','03_APPLICATION/navigation.js','03_APPLICATION/ui/omega-ui.css','NEUROGENESIS/classic-play.js'].includes(f.path)))assert.equal(hash(f.path),f.sha256)
}
console.log('PASS generation, pinned manifests, world totals and changed members');
