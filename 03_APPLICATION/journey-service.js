// Application-owned station session factory; no production bindings currently approved.
import {Host} from '../02_CORE/host.js';
import {SaveStore} from '../02_CORE/save.js';
import {StationCompletion} from '../02_CORE/station-completion.js';
import {stationContext} from '../02_CORE/station-context.js';
import {projectJourneys} from './journey-progress.js';
// Validate catalog linkage and hidden IDs before creating any write capability.
export function createJourneyService({catalog,contract,registry,storage,audio}){
 projectJourneys(catalog,contract,[]);
 const bindings=new Map(contract.bindings.map(b=>[b.stationId,Object.freeze({...stationContext(b),approval:'approved'})]));
 const snapshot=structuredClone(contract),catalogSnapshot=structuredClone(catalog);
 const stores=new Map([...bindings].map(([id,b])=>[id,new StationCompletion(storage,b)]));
 let active=null;
 function close(){const old=active;active=null;old?.close();}
 return Object.freeze({
  async open(stationId,target){
   const b=bindings.get(stationId);if(!b)throw Error('station not approved');
   if(registry.get(b.runtimeId)?.manifest.version!==b.runtimeVersion)throw Error('station runtime unavailable');
   close();
   const host=new Host(registry,{save:SaveStore.forStation(storage,b),progress:stores.get(stationId),...(audio?{audio}:{})});
   active=host;
   try{const ok=await host.open(b.runtimeId,target);return active===host&&ok;}catch(e){if(active===host){active=null;host.close();}throw e;}
  },
  dispatch(action){if(!active)throw Error('no station session');return active.dispatch(action);},
  checkpoint(){if(!active)throw Error('no station session');return active.checkpoint();},
  status(){return active?.status();},
  snapshot(){return active?.snapshot();},
  close,
  progress(){
   const receipts=[],issues=[];
   for(const [id,s] of stores){const r=s.read();if(r.status==='ok')receipts.push(r.receipt);else if(r.status!=='missing')issues.push({stationId:id,status:r.status});}
   return {...projectJourneys(catalogSnapshot,snapshot,receipts),storageIssues:issues};
  }
 });
}
