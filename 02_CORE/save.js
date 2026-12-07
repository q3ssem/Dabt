import {stationContext,stationStorageKey,sameStationContext} from './station-context.js';
import {checksum} from './save-guard.js';
export class SaveStore {
 #station=null;
 constructor(storage,options={}){this.storage=storage;if(Object.hasOwn(options,'station'))this.#station=stationContext(options.station);}
 static forStation(storage,binding){return new SaveStore(storage,{station:binding});}
 key(id){
  if(typeof id!=='string'||!/^pz_[a-z0-9_]+$/.test(id))throw new Error('invalid id');
  if(!this.#station)return 'mindlab6:'+id;
  if(id!==this.#station.runtimeId)throw new Error('station runtime mismatch');
  return stationStorageKey(this.#station);
 }
 #matches(id,version){return !this.#station||(id===this.#station.runtimeId&&version===this.#station.runtimeVersion);}
 write(id,version,state,validate=()=>true,pendingCompletion=false){
  try{
   if(!this.#matches(id,version)||typeof version!=='string'||!version||state===undefined||!validate(state))return false;
   const envelope=this.#station?{schemaVersion:2,id,version,owner:this.#station,state,pendingCompletion:pendingCompletion===true}:{schemaVersion:1,id,version,state,pendingCompletion:pendingCompletion===true};
   const raw=JSON.stringify(envelope),copy=JSON.parse(raw);
   if(!Object.hasOwn(copy,'state')||!validate(copy.state))return false;
   const key=this.key(id),previous=this.storage.getItem(key);
   // A save that the current driver cannot read must never be silently replaced.
   // Keep its exact bytes under a backup/export-compatible quarantine key before
   // writing new progress. Refuse on quota, collision, verification or read errors.
   if(previous!==null){
    let compatible=false;
    try{const x=JSON.parse(previous);compatible=!!x&&x.schemaVersion===(this.#station?2:1)&&x.id===id&&x.version===version&&Object.hasOwn(x,'state')&&validate(x.state)&&(!this.#station||(sameStationContext(x.owner,this.#station)&&typeof x.pendingCompletion==='boolean'))}catch{}
    if(!compatible){
     const archive=key+':quarantine:unification-r02:'+checksum(previous);
     if(archive.length>300)return false;
     const existing=this.storage.getItem(archive);
     if(existing!==null&&existing!==previous)return false;
     if(existing===null)this.storage.setItem(archive,previous);
     if(this.storage.getItem(archive)!==previous)return false;
    }
    if(this.storage.getItem(key)!==previous)return false;
   }
   this.storage.setItem(key,raw);
   if(this.storage.getItem(key)!==raw){
    // Best-effort rollback; incompatible old data already has a verified archive.
    if(previous!==null)this.storage.setItem(key,previous);else this.storage.removeItem?.(key);
    return false;
   }
   return true;
  }catch{return false}
 }
 read(id,version,validate){
  if(!this.#matches(id,version))return {status:'invalid'};
  let raw;try{raw=this.storage.getItem(this.key(id))}catch{return {status:'unavailable-or-corrupt'}}
  if(raw===null)return {status:'missing'};
  try{
   const x=JSON.parse(raw);
   if(!x||x.schemaVersion!==(this.#station?2:1)||x.id!==id||x.version!==version||!Object.hasOwn(x,'state')||!validate(x.state))return {status:'invalid'};
   if(this.#station&&(!sameStationContext(x.owner,this.#station)||typeof x.pendingCompletion!=='boolean'))return {status:'invalid'};
   return {status:'ok',state:x.state,pendingCompletion:x.pendingCompletion===true};
  }catch{return {status:'unavailable-or-corrupt'}}
 }
}
