import assert from 'node:assert/strict';
const {SaveStore}=await import(new URL('../02_CORE/save.js',import.meta.url));
const {createState,normalize}=await import(new URL('../04_PUZZLES/dragonwar1/004/state.mjs',import.meta.url));
const id='pz_rush',v='dragonwar1-v15-calibration-1', valid=x=>!!normalize(x);
const first=createState(), second=createState(); for(let i=0;!second.engine.moves&&i<second.engine.stage.cars.length;i++)for(const n of [-1,1])if(second.action({type:'move',i,n}))break;
assert.equal(second.engine.moves,1);
function fresh(){const data=new Map();return {getItem:key=>data.get(key)??null,setItem:(key,x)=>data.set(key,x),removeItem:key=>data.delete(key)}}
const rows=[];
for(const version of [v,'historical-v11','future-v16'])for(const pending of [true,false])for(const old of [true,false]){
 const s=fresh(),A=new SaveStore(s),B=new SaveStore(s),key=A.key(id);
 if(old)assert(A.write(id,v,first.serialize(),valid));
 const other=second.serialize(),set=s.setItem;let raw,ran=false;
 s.setItem=(k,value)=>{set(k,value);if(!ran&&k===key){ran=true;assert(B.write(id,version,other,valid,pending));raw=s.getItem(key)}};
 const ok=A.write(id,v,first.serialize(),valid);assert.equal(ok,false);const b=B.read(id,version,valid);
 const kept=b.status==='ok'&&b.pendingCompletion===pending&&JSON.stringify(b.state)===JSON.stringify(other)&&s.getItem(key)===raw;
 if(version===v||process.argv[3]!=='baseline')assert(kept);
 rows.push({version,old,pending,kept,after:b.status})
}
let controls=0;
for(const foreign of ['{bad',JSON.stringify({schemaVersion:1,id,version:'bad',pendingCompletion:true}),JSON.stringify({schemaVersion:1,id:'pz_another',version:'v2',state:{},pendingCompletion:true}),JSON.stringify({schemaVersion:1,id,version:'v2',state:{},pendingCompletion:'bad'}),JSON.stringify({schemaVersion:1,id,version:v,state:{},pendingCompletion:true})])for(const old of [true,false]){
 const s=fresh(),A=new SaveStore(s),key=A.key(id);
 if(old)assert(A.write(id,v,first.serialize(),valid));const raw=s.getItem(key);
 let set=s.setItem,alter=true;s.setItem=(k,x)=>{if(alter&&k===key){alter=false;set(k,foreign)}else set(k,x)};
 assert(!A.write(id,v,second.serialize(),valid));assert.equal(s.getItem(key),raw);controls++;
}
for(const scope of ['campaign','side']){
 const s=fresh(),bind=runtimeVersion=>({scope,approval:'approved',chapterId:'sea1',stationId:'s1',bindingRevision:'r1',runtimeId:id,runtimeVersion});
 const a=SaveStore.forStation(s,bind(v)),b=SaveStore.forStation(s,bind('future-v16'));assert.notEqual(a.key(id),b.key(id));
 assert(a.write(id,v,first.serialize(),valid));assert(b.write(id,'future-v16',second.serialize(),valid,true));
 assert.deepEqual(a.read(id,v,valid).state,first.serialize());assert.deepEqual(b.read(id,'future-v16',valid).state,second.serialize());controls++;
}
console.log(JSON.stringify({scope:'deterministic interleaving between set and verification; not a cross-process lock',passed:rows.filter(x=>x.kept).length,cases:rows.length,controls,rows},null,2))
