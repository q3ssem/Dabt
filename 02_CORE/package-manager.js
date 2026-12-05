// R04.12 — Package Manager (TITAN). Local, data-only control over package slots:
// approval ledger, protected packages, compatibility matrix, feature flags (disable a
// faulty engine locally), changelog. No network, no publication authority. The owner's
// approval is recorded as data supplied by the release process; this module cannot grant it.
const SCHEMA=1;
const need=(ok,m)=>{if(!ok)throw Error(m)};
export const CORE_API=Object.freeze({major:1,minor:3});// R04.36 SDK contract version

export function compatible(requires,core=CORE_API){
 if(!requires||!Number.isInteger(requires.coreApi))return {ok:false,reason:'missing coreApi requirement'};
 if(requires.coreApi!==core.major)return {ok:false,reason:`core API ${core.major}.x required ${requires.coreApi}.x`};
 if(Number.isInteger(requires.minMinor)&&requires.minMinor>core.minor)return {ok:false,reason:`core API ${core.major}.${core.minor} below required ${core.major}.${requires.minMinor}`};
 return {ok:true};
}

export function createPackageManager({storage=null,now=()=>Date.now(),core=CORE_API}={}){
 const key='mindlab6:package-manager:v1';
 const slots=new Map(),meta=new Map();
 let state={schemaVersion:SCHEMA,disabled:{},protected:[],changelog:[]},persist='memory';
 if(storage){try{const raw=storage.getItem(key);if(raw){const x=JSON.parse(raw);if(x?.schemaVersion===SCHEMA&&x.disabled&&Array.isArray(x.protected)&&Array.isArray(x.changelog)){state=x;persist='ok'}else persist='ignored-invalid'}else persist='ok'}catch{persist='unavailable'}}
 const save=()=>{if(!storage)return true;try{storage.setItem(key,JSON.stringify(state));return true}catch{return false}};
 const log=(event,detail)=>{state.changelog.push({at:now(),event,...detail});if(state.changelog.length>500)state.changelog.splice(0,state.changelog.length-500);};
 const api={
  persistence:()=>persist,
  register(slot,requires){
   need(slot&&typeof slot.id==='string'&&!slots.has(slot.id),'invalid or duplicate slot');
   const c=compatible(requires,core);slots.set(slot.id,slot);meta.set(slot.id,Object.freeze({...requires}));
   if(!c.ok){state.disabled[slot.id]={reason:'incompatible: '+c.reason,at:now(),automatic:true};log('auto-disabled',{id:slot.id,reason:c.reason});save();}
   return c;
  },
  isEnabled:id=>!state.disabled[id],
  disable(id,reason){need(slots.has(id)&&typeof reason==='string'&&reason.trim(),'unknown package or missing reason');state.disabled[id]={reason,at:now(),automatic:false};log('disabled',{id,reason});return save();},
  enable(id){need(slots.has(id),'unknown package');const d=state.disabled[id];if(d?.automatic)return false;delete state.disabled[id];log('enabled',{id});return save();},
  protect(id){need(slots.has(id),'unknown package');if(!state.protected.includes(id))state.protected.push(id);log('protected',{id});return save();},
  // Activation path: approval must come from the release record; protected packages need an explicit protected-override flag in it.
  activate(id,{approval}={}){
   const slot=slots.get(id);need(slot,'unknown package');
   const staged=slot.status().staged;if(!staged)return {status:'refused',reason:'nothing staged'};
   if(!approval||approval.revision!==id+'@'+staged.version||approval.by!=='owner'||typeof approval.reference!=='string')return {status:'refused',reason:'no owner approval record for this revision'};
   if(state.protected.includes(id)&&approval.overrideProtected!==true)return {status:'refused',reason:'protected package'};
   if(!api.isEnabled(id))return {status:'refused',reason:'package disabled'};
   const r=slot.requestActivation();log('activation-requested',{id,version:staged.version,result:r.status,reference:approval.reference});save();return r;
  },
  rollback(id,reason){const slot=slots.get(id);need(slot,'unknown package');const r=slot.requestRollback();log('rollback-requested',{id,reason:String(reason||''),result:r.status});save();return r;},
  matrix(){return [...slots].map(([id,s])=>{const st=s.status();return Object.freeze({id,active:st.active.version,previous:st.previous?.version??null,staged:st.staged?.version??null,pending:st.pending?.kind??null,openSessions:st.openSessions,requires:meta.get(id),compatible:compatible(meta.get(id),core).ok,enabled:api.isEnabled(id),protected:state.protected.includes(id),disabledReason:state.disabled[id]?.reason??null})});},
  changelog:()=>Object.freeze(state.changelog.map(x=>Object.freeze({...x}))),
  // Loader guard for Registry entries: a disabled package refuses new sessions; open sessions are untouched.
  guard(id,loader){need(typeof loader==='function','loader required');return async()=>{if(!api.isEnabled(id))throw Error('package disabled: '+state.disabled[id].reason);return loader();};}
 };
 return Object.freeze(api);
}
