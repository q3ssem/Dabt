export class SaveStore {
 constructor(storage){this.storage=storage;}
 key(id){if(typeof id!=='string'||!/^pz_[a-z0-9_]+$/.test(id))throw new Error('invalid id');return 'mindlab6:'+id;}
 write(id,version,state,validate=()=>true){try{if(typeof version!=='string'||!version||state===undefined||!validate(state))return false;const raw=JSON.stringify({schemaVersion:1,id,version,state});const copy=JSON.parse(raw);if(!Object.hasOwn(copy,'state')||!validate(copy.state))return false;this.storage.setItem(this.key(id),raw);return true}catch{return false}}
 read(id,version,validate){let raw;try{raw=this.storage.getItem(this.key(id))}catch{return {status:'unavailable-or-corrupt'}}if(raw===null)return {status:'missing'};try{const x=JSON.parse(raw);if(!x||x.schemaVersion!==1||x.id!==id||x.version!==version||!Object.hasOwn(x,'state')||!validate(x.state))return {status:'invalid'};return {status:'ok',state:x.state}}catch{return {status:'unavailable-or-corrupt'}}}
}