// R04.34 — legacy engine compatibility (TITAN). Versioned driver API with adapters, protected
// historical identifiers, and a deprecation schedule. Old engines keep working unchanged.
export const DRIVER_API=Object.freeze({current:2,supported:[1,2]});
// v1: mount, dispose, snapshot, dispatch, isSolved (+ serialize/restore/validateState when saving)
// v2: v1 + optional describe() {mechanics, resumePolicy, hints:boolean}
const REQUIRED=['mount','dispose','dispatch','isSolved'];
export function adaptDriver(driver,{apiVersion=1,resumePolicy='none'}={}){
 if(!DRIVER_API.supported.includes(apiVersion))return {ok:false,reason:'unsupported driver API '+apiVersion};
 const missing=REQUIRED.filter(k=>typeof driver?.[k]!=='function');if(missing.length)return {ok:false,reason:'missing '+missing.join(',')};
 const adapted=Object.create(driver);
 if(typeof driver.snapshot!=='function')adapted.snapshot=()=>typeof driver.serialize==='function'?driver.serialize():undefined;
 if(typeof driver.describe!=='function')adapted.describe=()=>({apiVersion,mechanics:[],resumePolicy,hints:false,adapted:true});
 return {ok:true,driver:adapted,saving:['serialize','restore','validateState'].every(k=>typeof driver[k]==='function')};
}
export function assertHistoricalIds(previous,next){
 // previous/next: {[historicalId]: number|string}. An id may be added, never renamed or reassigned.
 const problems=[];
 for(const [id,slot] of Object.entries(previous)){if(!(id in next))problems.push('removed '+id);else if(next[id]!==slot)problems.push('reassigned '+id);}
 const seen=new Map();for(const [id,slot] of Object.entries(next)){if(seen.has(slot))problems.push('duplicate slot '+slot+' for '+seen.get(slot)+' and '+id);seen.set(slot,id)}
 return {ok:problems.length===0,problems};
}
export const DEPRECATIONS=Object.freeze([
 {contract:'driver API v1 without describe()',status:'SUPPORTED',plan:'adapter supplies describe(); no removal date without owner decision'},
 {contract:'freeLevelKey v1 (package version in key)',status:'RESERVED_UNUSED',plan:'superseded by freeLevelSaveKeyV2; never used for production saves'},
 {contract:'legacy save keys (miran:v2, mindlab-rebuild/*)',status:'PROTECTED',plan:'read-compatible forever; included in local backups'}
]);
