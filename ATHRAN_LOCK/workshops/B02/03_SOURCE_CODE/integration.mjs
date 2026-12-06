import {driverFor} from './driver.mjs';
export const stationIds=Object.freeze(['ml10_04','ml10_05','ml10_06']);
// Caller supplies the central registry, actual Host and the three officially assigned IDs.
// No storage, progress, rewards or registration IDs are invented here.
export function registerB02(registry, manifests, makeDriver = driverFor){
 const entries=stationIds.map(stationId=>{
  const m=manifests?.[stationId];
  if(!m||m.stationId!==stationId||typeof m.id!=='string'||!/^pz_[a-z0-9_]+$/.test(m.id)||typeof m.version!=='string'||!m.version.trim()||registry.get(m.id))throw Error('Missing, invalid or occupied runtime ID: '+stationId);
  return [stationId,m];
 });
 if(new Set(entries.map(([,m])=>m.id)).size!==stationIds.length)throw Error('Duplicate runtime IDs');
 for(const [stationId,m] of entries)registry.register(m,async()=>makeDriver(stationId));
 return Object.freeze(Object.fromEntries(entries.map(([s,m])=>[s,m.id])));
}
export function bindB02Actions({target,host,scope,isActive}){
 if(typeof isActive!=='function')throw TypeError('isActive callback required');
 return scope.listen(target,'b02-action',e=>{
  if(!isActive()||e.target.parentNode!==target||!e.detail||typeof e.detail!=='object')return;
  host.dispatch(e.detail);
 });
}
