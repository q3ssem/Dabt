import assert from 'node:assert/strict';
import {SaveStore} from '../02_CORE/save.js';
import {checksum} from '../02_CORE/save-guard.js';
import {exportBackup,inspectBackup} from '../02_CORE/backup.js';
class Storage{
 constructor(){this.map=new Map();this.fail=null;this.silent=null;}
 get length(){return this.map.size} key(i){return [...this.map.keys()][i]??null}
 getItem(k){return this.map.get(k)??null}
 setItem(k,v){if(this.fail?.(k))throw Error('quota');if(!this.silent?.(k))this.map.set(k,String(v))}
 removeItem(k){this.map.delete(k)}
}
const id='pz_binary',v='dragonwar1-v15-calibration-1',validate=s=>s?.schema===2&&Array.isArray(s.records);
const next={schema:2,records:[]},legacy=JSON.stringify({schemaVersion:1,id,version:v,state:{schema:1,state:{grid:[0,-1]},hints:0},pendingCompletion:true});
const s=new Storage(),store=new SaveStore(s),k=store.key(id),archive=k+':quarantine:unification-r02:'+checksum(legacy);
s.setItem(k,legacy);
assert.equal(store.read(id,v,validate).status,'invalid');assert.equal(s.length,1);
assert.equal(store.write(id,v,next,validate),true);assert.equal(s.getItem(archive),legacy);assert.deepEqual(store.read(id,v,validate).state,next);
assert.equal(store.write(id,v,{schema:2,records:[1]},validate),true);assert.equal(s.length,2);assert.equal(s.getItem(archive),legacy);
const exported=JSON.parse(exportBackup({storage:s}));assert.deepEqual(exported.entries.find(([key])=>key===archive),[archive,legacy]);assert.equal(inspectBackup(JSON.stringify(exported),{storage:s}).ok,true);
for(const mode of ['quota','silent','collision']){
 const a=new Storage(),b=new SaveStore(a);a.setItem(k,legacy);
 if(mode==='quota')a.fail=x=>x===archive;else if(mode==='silent')a.silent=x=>x===archive;else a.setItem(archive,'different');
 assert.equal(b.write(id,v,next,validate),false,mode);assert.equal(a.getItem(k),legacy,mode);
}
for(const old of ['{broken',JSON.stringify({schemaVersion:1,id,version:'different',state:next})]){
 const a=new Storage(),b=new SaveStore(a);a.setItem(k,old);assert.equal(b.write(id,v,next,validate),true);assert.equal(a.getItem(k+':quarantine:unification-r02:'+checksum(old)),old);
}
const a=new Storage(),b=SaveStore.forStation(a,{approval:'approved',scope:'campaign',chapterId:'sea1',stationId:'s1',bindingRevision:'r1',runtimeId:id,runtimeVersion:v});
const sk=b.key(id);a.setItem(sk,legacy);assert.equal(b.write(id,v,next,validate),true);assert.equal(a.getItem(sk+':quarantine:unification-r02:'+checksum(legacy)),legacy);assert.equal(a.getItem(k),null);assert.equal(b.read(id,v,validate).status,'ok');
console.log('PASS: incompatible, corrupt, version mismatch, pending completion marker, verified quarantine, export, quota, silent failure, collision, repeated writes and station isolation');
