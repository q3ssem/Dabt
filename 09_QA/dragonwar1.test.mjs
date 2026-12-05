import fs from 'node:fs';
import {createHash} from 'node:crypto';
import test from 'node:test';import assert from 'node:assert/strict';
import {Scope}from'../02_CORE/scope.js';import {Registry}from'../02_CORE/registry.js';import {Host}from'../02_CORE/host.js';import {SaveStore}from'../02_CORE/save.js';import {Progress}from'../02_CORE/progress.js';
import {registerDragonWar}from'../04_PUZZLES/dragonwar1/register.mjs';
const ledger=JSON.parse(fs.readFileSync(new URL('../04_PUZZLES/PUZZLE_REGISTRY.json',import.meta.url)));
const calibration=ledger.puzzles.filter(p=>ledger.active.includes(p.id)).map(p=>({number:p.historicalNumber,id:p.id}));
test('central ledger covers 86 unique identities, preserves hidden access and imports intact source engines/assets',async()=>{
 assert.equal(ledger.puzzles.length,86);assert.equal(new Set(ledger.puzzles.map(p=>p.id)).size,86);
 assert.deepEqual(ledger.puzzles.map(p=>p.historicalNumber),Array.from({length:86},(_,i)=>String(i+1).padStart(3,'0')));
 for(const n of ['073','076'])assert.equal(ledger.puzzles.find(p=>p.historicalNumber===n).catalogVisibility,'owner-hidden');
 const registry=new Registry();registerDragonWar(registry,ledger);assert.equal(registry.list().length,ledger.active.length);
 for (const id of ['pz_ybell','pz_ymap']) assert.equal(Boolean(registry.get(id)),ledger.active.includes(id));
 const digest=buffer=>createHash('sha256').update(buffer).digest('hex');
 for(const p of calibration){const base=new URL('../04_PUZZLES/dragonwar1/'+p.number+'/',import.meta.url),source=JSON.parse(fs.readFileSync(new URL('SOURCE.json',base)));const filename=fs.existsSync(new URL('engine.js',base))?'engine.js':'engine.mjs';assert.equal(digest(fs.readFileSync(new URL(filename,base))),source.engineSha256);assert.equal(typeof (await registry.get(p.id).loader()).createDriver,'function')}
 const assets=JSON.parse(fs.readFileSync(new URL('./DRAGONWAR1_ASSET_INVENTORY.json',import.meta.url)));
 for(const asset of assets){assert(!/historical_evidence|ARCHIVE|\/tests\//.test(asset.path));const bytes=fs.readFileSync(new URL('../'+asset.path,import.meta.url));assert.equal(bytes.length,asset.bytes);assert.equal(digest(bytes),asset.sha256)}
});
const storage=()=>{const m=new Map();return{getItem:k=>m.get(k)??null,setItem:(k,v)=>m.set(k,v)}};
const witness={
'001':[30,18,22,16,13].map(cell=>({type:'pick',cell})),
'002':[['r2',-1],['c2',-1],['r0',1],['c1',-1],['r3',-1]].map(([line,sign])=>({type:'shift',line,sign})),
'003':[0,1,3,4,6,8].map(i=>({type:'rotate',i})),
'004':[[1,-1],[2,-2],[4,-1],[6,1],[7,2],[9,2],[5,2],[0,1],[10,-4],[0,-1],[5,-2],[7,-3],[9,-3],[2,1],[5,2],[8,3],[0,3],[5,-2],[9,1],[10,3],[6,-1],[5,-1],[0,2]].map(([i,n])=>({type:'move',i,n})),
'005':[1,5,2,4].flatMap((v,i)=>Array.from({length:v},()=>({type:'turn',i,delta:1}))).concat({type:'submit'})};
Object.assign(witness,JSON.parse(fs.readFileSync(new URL('./dragonwar1-b02-witness.json',import.meta.url))));
Object.assign(witness,JSON.parse(fs.readFileSync(new URL('./dragonwar1-b03-witness.json',import.meta.url))));
Object.assign(witness,JSON.parse(fs.readFileSync(new URL('./dragonwar1-b04-witness.json',import.meta.url))));
Object.assign(witness,JSON.parse(fs.readFileSync(new URL('./dragonwar1-b05-witness.json',import.meta.url))));
Object.assign(witness,JSON.parse(fs.readFileSync(new URL('./dragonwar1-b06-witness.json',import.meta.url))));
Object.assign(witness,JSON.parse(fs.readFileSync(new URL('./dragonwar1-b07-witness.json',import.meta.url))));
Object.assign(witness,JSON.parse(fs.readFileSync(new URL('./dragonwar1-b08-witness.json',import.meta.url))));
Object.assign(witness,JSON.parse(fs.readFileSync(new URL('./dragonwar1-b09-witness.json',import.meta.url))));
Object.assign(witness,JSON.parse(fs.readFileSync(new URL('./dragonwar1-b10-witness.json',import.meta.url))));
Object.assign(witness,JSON.parse(fs.readFileSync(new URL('./dragonwar1-b11-witness.json',import.meta.url))));
Object.assign(witness,JSON.parse(fs.readFileSync(new URL('./dragonwar1-b12-witness.json',import.meta.url))));
Object.assign(witness,JSON.parse(fs.readFileSync(new URL('./dragonwar1-b13-witness.json',import.meta.url))));
Object.assign(witness,JSON.parse(fs.readFileSync(new URL('./dragonwar1-b14-witness.json',import.meta.url))));
Object.assign(witness,JSON.parse(fs.readFileSync(new URL('./dragonwar1-b15-witness.json',import.meta.url))));
Object.assign(witness,JSON.parse(fs.readFileSync(new URL('./dragonwar1-b16-witness.json',import.meta.url))));
Object.assign(witness,JSON.parse(fs.readFileSync(new URL('./dragonwar1-b17-witness.json',import.meta.url))));
Object.assign(witness,JSON.parse(fs.readFileSync(new URL('./dragonwar1-b18-witness.json',import.meta.url))));
Object.assign(witness,JSON.parse(fs.readFileSync(new URL('./dragonwar1-b19-witness.json',import.meta.url))));
for(const p of calibration)test(p.number+' driver contract, legal witness, restore and no forged state',async()=>{
 const {createDriver}=await import('../04_PUZZLES/dragonwar1/'+p.number+'/driver.mjs');const scope=new Scope(),controller=new AbortController();const d=createDriver({target:{},scope,signal:controller.signal,services:{},manifest:{id:p.id}});assert(!d.isSolved());const original=d.serialize();assert(d.validateState(original));assert(!d.validateState({...original,state:{won:true}}));assert(!d.restore({}));assert.deepEqual(d.serialize(),original);d.dispatch({type:'hint'});assert(!d.isSolved());d.dispatch({type:'reset'});
 d.dispatch(witness[p.number][0]);const part=d.serialize();assert(d.restore(part));assert.deepEqual(d.serialize(),part);d.dispatch({type:'reset'});for(const a of witness[p.number]){assert(!d.isSolved());const r=d.dispatch(a);assert(!r?.then)}assert(d.isSolved());const saved=d.serialize();assert(d.restore(saved));assert(d.isSolved());d.dispose();assert.equal(d.dispatch({type:'reset'}),false);scope.dispose();
});
test('library progress cannot modify campaign achievements',()=>{const s=storage(),campaign=new Progress(s),library=new Progress(s,{namespace:'dragonwar1-library'});assert(library.record('pz_tpath',{isSolved:()=>true}));assert.deepEqual(campaign.list(),[]);assert.deepEqual(new Progress(s).list(),[]);assert.deepEqual(new Progress(s,{namespace:'dragonwar1-library'}).list(),['pz_tpath']);assert(!library.record('pz_tpath',{isSolved:()=>true}))});
test('UI action lease dispatches through Host and expires after navigation',async()=>{let lease,n=0;const r=new Registry();r.register({id:'pz_test',version:'1'},async()=>({createDriver({services}){lease=services.dispatch;return {mount(){},dispose(){},snapshot:()=>n,dispatch:a=>n+=a,isSolved:()=>false}}}));const target={ownerDocument:{createElement:()=>({remove(){}})},appendChild(){}};const h=new Host(r);await h.open('pz_test',target);lease(2);assert.equal(h.snapshot(),2);h.close();assert.throws(()=>lease(3),/expired/);assert.equal(n,2)});
test('real driver retains pending completion across failed progress write and rewards once',async()=>{
 const map=new Map();let fail=true;
 const s={getItem:k=>map.get(k)??null,setItem(k,v){if(fail&&k.includes(':progress:'))throw Error('quota');map.set(k,v)}};
 const r=new Registry(),{createDriver}=await import('../04_PUZZLES/dragonwar1/001/driver.mjs');
 r.register({id:'pz_tpath',version:'calibration-test'},async()=>({createDriver(options){const driver=createDriver(options);driver.mount=()=>{};return driver}}));
 const target={ownerDocument:{createElement:()=>({remove(){}})},appendChild(){}};
 const save=new SaveStore(s),library=()=>new Progress(s,{namespace:'dragonwar1-library'});
 const first=new Host(r,{save,progress:library()});await first.open('pz_tpath',target);
 for(const a of witness['001'])first.dispatch(a);
 assert.deepEqual(library().list(),[]);assert.equal(JSON.parse(map.get('mindlab6:pz_tpath')).pendingCompletion,true);first.close();
 fail=false;const second=new Host(r,{save,progress:library()});await second.open('pz_tpath',target);
 assert.deepEqual(library().list(),['pz_tpath']);assert.equal(JSON.parse(map.get('mindlab6:pz_tpath')).pendingCompletion,false);
 second.checkpoint();second.close();const third=new Host(r,{save,progress:library()});await third.open('pz_tpath',target);
 assert.deepEqual(library().list(),['pz_tpath']);assert.deepEqual(new Progress(s).list(),[]);third.close();
});
