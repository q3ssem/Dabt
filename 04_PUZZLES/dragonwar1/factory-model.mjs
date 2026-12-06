// Adapt an unchanged factory engine to the shared state driver contract.
// Every transition is replayed by the original engine, never by a second rule set.
export function factoryModel(source) {
 const fresh=()=>source.createEngine();
 const load=state=>{const engine=fresh();if(!engine.restore(state))return null;return engine};
 return {
  ...source,
  initial:()=>fresh().serialize(),
  restore:state=>load(state)?.serialize()??fresh().serialize(),
  snapshot:state=>load(state)?.snapshot(),
  won:state=>load(state)?.isSolved()===true,
  hint:(state,stage)=>load(state)?.hint(stage),
  transition(state,action){
   const engine=load(state);if(!engine)throw Error('invalid engine state');
   const result=action.type==='hint'?{ok:true}:engine.dispatch(action);
   return {state:engine.serialize(),error:result.ok?undefined:result.error};
  }
 };
}
