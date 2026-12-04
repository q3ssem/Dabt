export class SaveStore {
 constructor(storage){this.storage=storage;}
 key(id){if(!/^pz_[a-z0-9_]+$/.test(id))throw new Error('invalid id');return 'mindlab6:'+id;}
 write(id,version,state){try{this.storage.setItem(this.key(id),JSON.stringify({schemaVersion:1,id,version,state}));return true}catch{return false}}
 read(id,version,validate){try{const raw=this.storage.getItem(this.key(id));if(raw===null)return {status:'missing'};const x=JSON.parse(raw);if(x.schemaVersion!==1||x.id!==id||x.version!==version||!validate(x.state))return {status:'invalid'};return {status:'ok',state:x.state}}catch{return {status:'unavailable-or-corrupt'}}}
}