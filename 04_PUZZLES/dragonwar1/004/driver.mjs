import {createState,normalize,CENTRAL_SAVE_KEY} from './state.mjs';import {createView} from './view.mjs';import {smartHint} from './hint.mjs';
export {CENTRAL_SAVE_KEY};
export function createDriver({target=null,scope=null,signal=null,services={},manifest=null}={}){
 const state=createState();let view,dead=Boolean(signal?.aborted);const stop=()=>{if(dead)return;dead=true;view?.dispose();view=undefined;services.audio?.stop();signal?.removeEventListener('abort',stop);};scope?.add(stop);signal?.addEventListener('abort',stop,{once:true});
 function snapshot(){const s=state.engine.snapshot();return {...s,stageId:state.id,moves:state.engine.moves,hints:state.hints,completed:state.completed,solved:state.isSolved()};}
 const driver={async mount(){if(dead)return;if(target&&!view)view=createView(target,scope,state,a=>services.dispatch?services.dispatch(a):driver.dispatch(a),signal);},dispatch(a){if(dead)return false;const before=state.engine.won,ok=state.action(a),error=ok?null:'الحركة غير متاحة.';view?.patch(a,error);if(ok&&services.audio&&typeof Audio==='function'){const kind=a.type==='move'&&state.engine.won&&!before?'success':a.type==='hint'?'hint':'tap';try{services.audio.play(new Audio(new URL(`./assets/${kind}.wav`,import.meta.url)));}catch{}}return {accepted:ok,state:snapshot(),error};},snapshot,isSolved:()=>state.isSolved(),serialize:()=>state.serialize(),validateState:x=>normalize(x)!==null,restore(x){if(dead||!state.restore(x))return false;view?.patch({type:'restore'});return true;},dispose:stop};return driver;
}
export default createDriver;
