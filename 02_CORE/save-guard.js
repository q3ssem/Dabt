// R04.16 — Save Guard (TITAN). Versioned envelopes, explicit tested migrations, backup before
// migration, verification after, rollback, quarantine copies for corrupt data.
// Never removes or overwrites a player record without first keeping a verified copy.
const PREFIX='mindlab6:';
const need=(ok,m)=>{if(!ok)throw Error(m)};
// FNV-1a 32-bit: integrity check against truncation/corruption, not a security measure.
export function checksum(text){let h=0x811c9dc5;for(let i=0;i<text.length;i++){h^=text.charCodeAt(i);h=Math.imul(h,0x01000193)>>>0;}return h.toString(16).padStart(8,'0');}

export function createSaveGuard({storage,now=()=>Date.now()}){
 need(storage&&typeof storage.getItem==='function'&&typeof storage.setItem==='function','storage required');
 const schemas=new Map(),migrations=new Map();
 const okKey=k=>typeof k==='string'&&k.startsWith(PREFIX)&&k.length<=300&&!/:(?:backup|quarantine):/.test(k);
 const write=(k,raw)=>{try{storage.setItem(k,raw);return storage.getItem(k)===raw}catch{return false}};
 const envelope=(kind,version,data)=>{const body=JSON.stringify(data);return JSON.stringify({schemaVersion:1,kind,version,checksum:checksum(body),data})};
 function decode(raw,kind){
  let x;try{x=JSON.parse(raw)}catch{return {ok:false,reason:'unparseable'}}
  if(!x||x.schemaVersion!==1||x.kind!==kind||!Number.isInteger(x.version)||!Object.hasOwn(x,'data'))return {ok:false,reason:'invalid envelope'};
  if(checksum(JSON.stringify(x.data))!==x.checksum)return {ok:false,reason:'checksum mismatch'};
  return {ok:true,version:x.version,data:x.data};
 }
 function path(kind,from,to){const out=[];let v=from;while(v<to){const m=migrations.get(kind+':'+v);if(!m)return null;out.push(m);v=m.to;}return v===to?out:null;}
 const api={
  defineSchema(kind,{version,validate}){need(/^[a-z][a-z0-9_-]{1,40}$/.test(kind)&&Number.isInteger(version)&&version>=1&&typeof validate==='function','invalid schema');schemas.set(kind,{version,validate});},
  defineMigration(kind,from,to,migrate){need(Number.isInteger(from)&&to===from+1&&typeof migrate==='function','migrations are single steps');need(!migrations.has(kind+':'+from),'duplicate migration');migrations.set(kind+':'+from,{from,to,migrate});},
  write(key,kind,data){const s=schemas.get(kind);need(okKey(key)&&s,'unknown key or schema');if(!s.validate(data))return {status:'invalid'};return {status:write(key,envelope(kind,s.version,data))?'ok':'write-failed'};},
  read(key,kind){
   const s=schemas.get(kind);need(okKey(key)&&s,'unknown key or schema');
   let raw;try{raw=storage.getItem(key)}catch{return {status:'unavailable'}}
   if(raw===null)return {status:'missing'};
   const d=decode(raw,kind);
   if(!d.ok){const q=key+':quarantine:'+now();write(q,raw);return {status:'corrupt',reason:d.reason,quarantine:q,originalKept:true};}
   if(d.version>s.version)return {status:'newer-than-app',version:d.version,originalKept:true};
   if(d.version===s.version)return s.validate(d.data)?{status:'ok',data:d.data}:{status:'invalid',originalKept:true};
   const steps=path(kind,d.version,s.version);if(!steps)return {status:'no-migration-path',from:d.version,to:s.version,originalKept:true};
   const backup=key+':backup:v'+d.version+':'+now();
   if(!write(backup,raw))return {status:'backup-failed',originalKept:true};
   let data=JSON.parse(JSON.stringify(d.data));
   try{for(const m of steps)data=m.migrate(JSON.parse(JSON.stringify(data)));}catch(e){return {status:'migration-failed',reason:String(e?.message||e),backup,originalKept:true};}
   if(!s.validate(data))return {status:'migration-invalid',backup,originalKept:true};
   const next=envelope(kind,s.version,data);
   if(!write(key,next)){write(key,raw);return {status:'migration-write-failed',backup,originalKept:storage.getItem(key)===raw};}
   const check=decode(storage.getItem(key),kind);
   if(!check.ok||JSON.stringify(check.data)!==JSON.stringify(data)){write(key,raw);return {status:'migration-verify-failed',backup,originalKept:true};}
   return {status:'migrated',from:d.version,to:s.version,data,backup};
  },
  backups(key){need(okKey(key),'invalid key');const list=[];try{for(let i=0;i<storage.length;i++){const k=storage.key(i);if(k?.startsWith(key+':backup:'))list.push(k)}}catch{}return list.sort();},
  // Restore the newest backup; the current value is itself backed up first.
  rollback(key){
   const list=api.backups(key);if(!list.length)return {status:'no-backup'};
   const raw=storage.getItem(list[list.length-1]),current=storage.getItem(key);
   if(current!==null&&!write(key+':backup:rollback:'+now(),current))return {status:'backup-failed'};
   return {status:write(key,raw)?'restored':'write-failed',from:list[list.length-1]};
  }
 };
 return Object.freeze(api);
}

// Free-play save identity v2: keyed by level revision, not package version, so a clean
// package update (R04.10) keeps free-level progress. v1 (package-contract.js) stays reserved.
export function freeLevelSaveKeyV2(packageId,levelId,levelRevision){
 need([packageId,levelId,levelRevision].every(x=>typeof x==='string'&&/^[a-z0-9_][a-z0-9_-]{0,79}$/.test(x)),'invalid free level identity');
 return ['mindlab6','save','free','v2',packageId,levelId,levelRevision].join(':');
}
