// R04.08: local free-level session, not story progress. Trusted package loaders only.
import {validatePackage,freeLevelKey} from './package-contract.js';
import {Registry} from './registry.js';
import {Host} from './host.js';
function same(a,b){return a&&Object.keys(a).length===Object.keys(b).length&&Object.keys(b).every(k=>a[k]===b[k])}
function stores(storage,p,level){
 const key=freeLevelKey(p,level.id),rewardKey=key.replace(':save:',':completion:');
 const owner=Object.freeze({runtimeId:p.id,runtimeVersion:p.version,levelId:level.id,levelRevision:level.revision});
 const matches=(id,version)=>id===p.id&&version===p.version;
 function readRecord(k){
  try{const raw=storage.getItem(k);if(raw===null)return {status:'missing'};const x=JSON.parse(raw);if(x?.schemaVersion!==1||!same(x.owner,owner))return {status:'invalid'};return {status:'ok',value:x};}catch{return {status:'unavailable-or-corrupt'}}
 }
 function completion(){
  const r=readRecord(rewardKey);return r.status==='ok'&&r.value.completed!==true?{status:'invalid'}:r;
 }
 const save={
  read(id,version,validate){
   if(!matches(id,version))return {status:'invalid'};
   const r=readRecord(key);if(r.status!=='ok')return {status:r.status};
   try{const x=r.value;if(typeof x.pendingCompletion!=='boolean'||!Object.hasOwn(x,'state')||!validate(x.state))return {status:'invalid'};return {status:'ok',state:x.state,pendingCompletion:x.pendingCompletion}}catch{return {status:'invalid'}}
  },
  write(id,version,state,validate,pendingCompletion){
   if(!matches(id,version))return false;
   try{const before=readRecord(key);if(!['ok','missing'].includes(before.status)||!validate(state))return false;
    const raw=JSON.stringify({schemaVersion:1,owner,state,pendingCompletion:pendingCompletion===true}),x=JSON.parse(raw);
    if(!Object.hasOwn(x,'state')||!validate(x.state))return false;storage.setItem(key,raw);return true;
   }catch{return false}
  }
 };
 const progress={
  record(id,driver){
   if(id!==p.id||driver.isSolved()!==true||completion().status!=='missing')return false;
   try{storage.setItem(rewardKey,JSON.stringify({schemaVersion:1,owner,completed:true}));return true}catch{return false}
  },
  list(){return completion().status==='ok'?[p.id]:[];}
 };
 return {save,progress,completion:()=>{const r=completion();return {completed:r.status==='ok',status:r.status}}};
}
export function createFreePlay({manifest,storage,loadModule,readLevel,audio,unlockPolicy='all'}){
 const p=validatePackage(manifest),levels=p.levels.filter(l=>l.mode==='free');
 if(typeof loadModule!=='function'||typeof readLevel!=='function'||!['all','sequential'].includes(unlockPolicy))throw Error('free play contract');
 const owned=new Map(levels.map(l=>[l.id,stores(storage,p,l)]));
 let active=null,epoch=0;
 function close(){epoch++;const old=active;active=null;old?.close();}
 function list(){let prior=true;return levels.map(l=>{const c=owned.get(l.id).completion(),unlocked=unlockPolicy==='all'||prior;prior=prior&&c.completed;return {...l,...c,unlocked};});}
 return Object.freeze({
  list,close,
  async open(levelId,target){
   const level=levels.find(l=>l.id===levelId);if(!level||!list().find(l=>l.id===levelId)?.unlocked)throw Error('free level unavailable');
   close();const e=epoch,r=new Registry(),s=owned.get(levelId);
   r.register({id:p.id,version:p.version},async()=>{
    const [module,data]=await Promise.all([loadModule(p),readLevel(level,p)]);
    if(typeof module?.createDriver!=='function')throw Error('missing createDriver');
    return {createDriver:ctx=>module.createDriver({...ctx,level:Object.freeze({...level,data:structuredClone(data)})})};
   });
   const host=new Host(r,{save:s.save,progress:s.progress,...(audio?{audio}:{})});
   active=host;
   try{return await host.open(p.id,target)&&epoch===e&&active===host;}catch(err){if(active===host)close();throw err}
  },
  dispatch(a){if(!active)throw Error('no free level');return active.dispatch(a)},
  checkpoint(){if(!active)throw Error('no free level');return active.checkpoint()},
  snapshot(){return active?.snapshot()},
  status(){return active?.status()}
 });
}
