import {createState,CENTRAL_SAVE_KEY,normalize} from './state.mjs';
import {createView} from './view.mjs';
export {CENTRAL_SAVE_KEY};
// Native Host adapter; no direct storage or reward access. The original assets directory is required.
export function createDriver({target,scope,signal,services={}}={}){
 const state=createState();let dead=Boolean(signal?.aborted),view;
 function dispose(){if(dead)return;dead=true;view?.dispose();view=undefined;services.audio?.stop();signal?.removeEventListener('abort',dispose);}
 scope?.add(dispose);signal?.addEventListener('abort',dispose,{once:true});
 return {async mount(){if(dead||!target||view)return;view=createView(target,a=>{if(!dead&&!signal?.aborted)return services.dispatch?.(a);});view.patch(state.snapshot(),{});},dispatch(a){if(dead||view?.isBusy()&&a?.type!=='selectStage')return {accepted:false};const r=state.dispatch(a),s=state.snapshot();view?.patch(s,a,r.ok?'':r.message||'الحركة غير متاحة');return {accepted:r.ok,state:s,error:r.ok?undefined:r.message};},snapshot:()=>state.snapshot(),serialize:()=>state.serialize(),validateState:x=>normalize(x)!==null,restore(x){if(dead||!state.restore(x))return false;view?.patch(state.snapshot(),{type:'restore'});return true;},isSolved:()=>state.isSolved(),dispose};
}
export {createView} from './view.mjs';
