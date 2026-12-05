// R04.32 — local backup and restore (TITAN). Export the player's local data to a versioned,
// checksummed JSON file; restore after a preview, selectively, with the current values kept
// in a restore-backup first. Import accepts only JSON text with string values under this app's
// prefixes; nothing in a backup is ever evaluated or executed. No cloud, no upload.
import {checksum} from './save-guard.js';
export const BACKUP_FORMAT='mindlab6-backup';
export const BACKUP_LIMIT=5*1024*1024;
const ALLOWED=[/^mindlab6:/,/^miran:v2$/,/^mindlab-rebuild\//];// historical keys kept compatible
const allowedKey=k=>typeof k==='string'&&k.length<=300&&ALLOWED.some(rx=>rx.test(k))&&!/^mindlab6:restore-backup:/.test(k);
function keysOf(storage){const out=[];for(let i=0;i<storage.length;i++){const k=storage.key(i);if(allowedKey(k))out.push(k)}return out.sort()}
export function exportBackup({storage,now=()=>new Date(),appVersion='mindlab6'}){
 const entries=keysOf(storage).map(k=>[k,storage.getItem(k)]);
 const body=JSON.stringify(entries);
 return JSON.stringify({format:BACKUP_FORMAT,schemaVersion:1,createdAt:now().toISOString(),app:appVersion,count:entries.length,checksum:checksum(body),entries});
}
export function inspectBackup(text,{storage}){
 if(typeof text!=='string'||text.length>BACKUP_LIMIT)return {ok:false,reason:'not a backup file or too large'};
 if(!/^\s*\{/.test(text))return {ok:false,reason:'not JSON data'};
 let x;try{x=JSON.parse(text)}catch{return {ok:false,reason:'unreadable'}}
 if(x?.format!==BACKUP_FORMAT)return {ok:false,reason:'unknown format'};
 if(x.schemaVersion!==1)return {ok:false,reason:x.schemaVersion>1?'backup from a newer version':'unsupported version'};
 if(!Array.isArray(x.entries)||x.entries.length!==x.count||checksum(JSON.stringify(x.entries))!==x.checksum)return {ok:false,reason:'damaged backup (checksum)'};
 for(const e of x.entries)if(!Array.isArray(e)||e.length!==2||!allowedKey(e[0])||typeof e[1]!=='string')return {ok:false,reason:'entry outside this app or not plain data: '+String(e?.[0]).slice(0,60)};
 const preview=x.entries.map(([k,v])=>{const cur=storage.getItem(k);return {key:k,status:cur===null?'new':cur===v?'same':'different',bytes:v.length*2}});
 return {ok:true,createdAt:x.createdAt,count:x.count,preview,entries:x.entries};
}
export function restoreBackup(text,{storage,keys,now=()=>Date.now()}){
 const info=inspectBackup(text,{storage});if(!info.ok)return {status:'refused',reason:info.reason};
 const chosen=new Set(keys??info.entries.map(e=>e[0]));
 const toWrite=info.entries.filter(([k])=>chosen.has(k));
 const previous=toWrite.map(([k])=>[k,storage.getItem(k)]).filter(([,v])=>v!==null);
 const backupKey='mindlab6:restore-backup:'+now();
 try{storage.setItem(backupKey,JSON.stringify(previous));if(storage.getItem(backupKey)!==JSON.stringify(previous))throw Error('verify')}catch{return {status:'refused',reason:'could not protect current data first'}}
 const written=[];
 for(const [k,v] of toWrite){try{storage.setItem(k,v);written.push(k)}catch{for(const [pk,pv] of previous)try{storage.setItem(pk,pv)}catch{}return {status:'rolled-back',reason:'write failed for '+k,backupKey}}}
 return {status:'restored',written,skipped:info.entries.length-written.length,backupKey};
}
