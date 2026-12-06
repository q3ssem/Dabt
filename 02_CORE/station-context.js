// G03-R04: storage ownership descriptor, not proof of approval or completion.
// The application must resolve a real approved binding through its trusted catalog.
const id=x=>typeof x==='string'&&x.length<=128&&/^[a-z0-9_]+$/.test(x);
const revision=x=>typeof x==='string'&&x.length>0&&x.length<=128&&x.trim()===x;
export const STATION_CONTEXT_FIELDS=Object.freeze(['scope','chapterId','stationId','bindingRevision','runtimeId','runtimeVersion']);
export function stationContext(binding){
 if(!binding||binding.approval!=='approved'||!['campaign','side'].includes(binding.scope)||!id(binding.chapterId)||!id(binding.stationId)||!id(binding.runtimeId)||!binding.runtimeId.startsWith('pz_')||!/^pz_[a-z0-9_]+$/.test(binding.runtimeId)||!revision(binding.bindingRevision)||!revision(binding.runtimeVersion))throw new Error('invalid station binding');
 const out=Object.fromEntries(STATION_CONTEXT_FIELDS.map(k=>[k,binding[k]]));
 // All key segments must be encodable; reject malformed Unicode rather than alias it.
 try{Object.values(out).forEach(v=>encodeURIComponent(v))}catch{throw new Error('invalid station binding')}
 return Object.freeze(out);
}
export function stationStorageKey(context){
 return 'mindlab6:save:station:v2:'+STATION_CONTEXT_FIELDS.map(k=>encodeURIComponent(context[k])).join(':');
}
export function sameStationContext(a,b){
 return a!==null&&typeof a==='object'&&!Array.isArray(a)&&Object.keys(a).length===STATION_CONTEXT_FIELDS.length&&STATION_CONTEXT_FIELDS.every(k=>Object.hasOwn(a,k)&&a[k]===b[k]);
}
