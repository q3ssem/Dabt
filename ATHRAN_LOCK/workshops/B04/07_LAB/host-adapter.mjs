import {Registry} from './project-zero/registry.js';
import {Host} from './project-zero/host.js';
import {SaveStore} from './project-zero/save.js';
import {Progress} from './project-zero/progress.js';
import {Scope} from './project-zero/scope.js';
export const STATIONS=Object.freeze(['ml10_10','ml10_11','ml10_12']);
export const runtimeId=id=>{if(!STATIONS.includes(id))throw Error('outside B04');return `pz_${id}`;};
export const VERSION='0.3.0-b04-lab';
// Laboratory only: preserve central save keys by wrapping the storage object.
export function isolatedStorage(storage){const prefix='b04-r05-host-lab:';return {getItem(k){return storage.getItem(prefix+k)},setItem(k,v){storage.setItem(prefix+k,v)}};}
export function createHostLab({target,storage,audio,onStatus=()=>{}}){
 const scope=new Scope(),registry=new Registry();for(const id of STATIONS)registry.register({id:runtimeId(id),version:VERSION},()=>import('../03_SOURCE_CODE/driver.mjs'));
 const save=new SaveStore(storage),progress=new Progress(storage),host=new Host(registry,{save,progress,audio});let active=false,disposed=false,epoch=0;
 scope.listen(target,'b04-action',event=>{if(!active||disposed||!target.contains(event.target))return;try{const result=host.dispatch(event.detail);onStatus({result,...host.status(),progress:progress.list()});}catch(error){onStatus({error:String(error)});}});
 async function open(id){if(disposed)throw Error('disposed');active=false;const e=++epoch;const ok=await host.open(runtimeId(id),target);if(e!==epoch||disposed)return false;active=ok;if(ok)onStatus({...host.status(),progress:progress.list()});return ok;}
 function close(){active=false;epoch++;host.close();}
 function dispose(){if(disposed)return;disposed=true;close();scope.dispose();}
 return Object.freeze({open,close,dispose,snapshot:()=>host.snapshot(),status:()=>host.status(),progress:()=>progress.list()});
}
