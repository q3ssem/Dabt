import assert from 'node:assert/strict';
class MemoryStorage {
  constructor(seed = {}, fault = null) {
    this.map = new Map(Object.entries(seed));
    this.fault = fault;
    this.calls = [];
  }
  get length() { return this.map.size; }
  key(i) { return Array.from(this.map.keys())[i] ?? null; }
  _fault(op, key, value) {
    this.calls.push([op, key, value]);
    const mode = this.fault?.(op, key, value, this.calls, this.map);
    if (mode === 'quota') throw new DOMException('Synthetic store full', 'QuotaExceededError');
    if (mode === 'block') throw new DOMException('Synthetic denied', 'SecurityError');
    return mode === 'silent';
  }
  setItem(key, value) { if (!this._fault('set', key, value)) this.map.set(String(key), String(value)); }
  removeItem(key) { if (!this._fault('remove', key)) this.map.delete(String(key)); }
  getItem(key) { if (this._fault('get', key)) return null; return this.map.get(String(key)) ?? null; }
  clear() { throw new Error('global clear not allowed'); }
  snapshot() { return Object.fromEntries(this.map); }
}

const base=new URL('../',import.meta.url);
const mode='candidate',amended=true;
const {SaveStore}=await import(new URL('02_CORE/save.js',base));
const {createState,normalize}=await import(new URL('04_PUZZLES/dragonwar1/004/state.mjs',base));
const {checksum}=await import(new URL('02_CORE/save-guard.js',base));
const {exportBackup,inspectBackup}=await import(new URL('02_CORE/backup.js',base));
const {restoreSafely}=await import(new URL('03_APPLICATION/restore-transaction.js',base));
const id='pz_rush',version='dragonwar1-v15-calibration-1', valid=x=>!!normalize(x);
const make=()=>createState(), start=make().serialize();
const moved=make(); for(let i=0;!moved.engine.moves&&i<moved.engine.stage.cars.length;i++)for(const n of [-1,1])if(moved.action({type:'move',i,n}))break;
assert.equal(moved.engine.moves,1);const competing=moved.serialize();
const records=[];
for(const scope of ['library','side','campaign']){
 const create=s=>scope==='library'?new SaveStore(s):SaveStore.forStation(s,{approval:'approved',scope,chapterId:'sea1',stationId:'s1',bindingRevision:'r1',runtimeId:id,runtimeVersion:version});
 function raw(state){const s=new MemoryStorage(),store=create(s);assert.equal(store.write(id,version,state,valid),true);return s.getItem(store.key(id))}
 const competitor=raw(competing),key=create(new MemoryStorage()).key(id);
 for(const seed of ['missing','current','legacy','corrupt'])for(const when of ['prepare','verify']){
  const old={missing:null,current:raw(start),legacy:' { "schemaVersion":1, "id":"pz_rush","version":"v11","state": { "note":"أثران" } } ',corrupt:'{"id":"pz_rush",'}[seed];
  let raced=false;const s=new MemoryStorage(old===null?{}:{[key]:old});
  const get=s.getItem.bind(s);let written=false;
  s.getItem=k=>{const prior=get(k);if(k===key&&!raced&&((when==='prepare'&&!written)||(when==='verify'&&written))){raced=true;s.map.set(k,competitor);return when==='prepare'?prior:competitor}return prior};
  const set=s.setItem.bind(s);s.setItem=(k,v)=>{if(k===key)written=true;return set(k,v)};
  const ok=create(s).write(id,version,start,valid);assert(raced);
  const kept=s.getItem(key)===competitor;
  records.push({scope,seed,when,kept,returned:ok});
  if(amended){assert.equal(ok,false);assert(kept)}
 }
 for(const issue of ['normal','silent','quota','blocked','collision']){
  const old=' {"version":"v11", "note":"أثران", "pendingCompletion":true }  ',archive=key+':quarantine:unification-r02:'+checksum(old);
  const s=new MemoryStorage({[key]:old,...(issue==='collision'?{[archive]:'other'}:{})},(op,k)=>k===archive&&op==='set'?(issue==='blocked'?'block':issue):null);
  const store=create(s);assert.equal(store.write(id,version,start,valid),issue==='normal');
  if(issue==='normal'){
   assert.equal(s.getItem(archive),old);const destination=new MemoryStorage({[key]:'old-sentinel'});const restored=restoreSafely(exportBackup({storage:s}),{storage:destination,inspect:inspectBackup});
   assert.equal(restored.status,'restored');assert.equal(destination.getItem(archive),old);assert.equal(destination.getItem(key),s.getItem(key));assert.deepEqual(JSON.parse(destination.getItem(restored.backupKey)),[[key,'old-sentinel']]);
  }else assert.equal(s.getItem(key),old)
 }
}
const migrated=[];
for (const legacy of [{schema:1,state:{v:1,journal:[]},hints:1},{v:1,journal:[]},{schemaVersion:2,puzzleId:id,currentStageId:'RUSH-01',completedStages:[],completionProofs:{},rewardsClaimed:[],stageStates:{},migratedFromLegacy:false,legacyBackup:null},start]){
 const s=new MemoryStorage(), store=new SaveStore(s),key=store.key(id);
 const original=JSON.stringify({schemaVersion:1,id,version,state:legacy,pendingCompletion:false});
 s.setItem(key,original);const got=store.read(id,version,valid);assert.equal(got.status,'ok');assert.equal(s.getItem(key),original);
 const model=createState();assert(model.restore(got.state));const state=model.serialize();assert.equal(state.schemaVersion,3);
 assert(store.write(id,version,state,valid));assert.deepEqual(store.read(id,version,valid).state,state);
 if(legacy.schema===1||legacy.v===1)assert.deepEqual(state.legacyBackup,legacy);
 migrated.push({input:legacy.schemaVersion||legacy.schema||'v1-raw',bank:state.layoutBank,stage:state.currentStageId,legacyStageIds:state.legacyStageIds});
}
console.log(JSON.stringify({mode,fixture:'deterministic storage interleaving, genuine Rush canonical states; synthetic station bindings and traffic, no cross-process atomicity claim',conflictPreserved:records.filter(x=>x.kept).length,total:records.length,records,quarantineAndRestore:15,migrated},null,2));
