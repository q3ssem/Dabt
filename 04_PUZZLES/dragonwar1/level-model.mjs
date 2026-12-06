// Models here adapt ownership and serialization; authored rules stay in source engines.
export function appliedModel(engine) {
 const initial=()=>engine.serialize(engine.initial());
 return {
  initial,
  restore:raw=>{const state=engine.restore(raw);return state?engine.serialize(state):initial()},
  snapshot:raw=>engine.restore(raw),
  won:raw=>engine.restore(raw)?.success===true,
  transition(raw,action){const result=engine.apply(engine.restore(raw),action);return {state:engine.serialize(result.state),error:result.kind==='error'?result.message:undefined,message:result.message,kind:result.kind}},
  hint:raw=>engine.apply(engine.restore(raw),{type:'hint'}).message
 };
}

export function journalModel(makeGame,definition) {
 const initial=()=>({schema:1,id:definition.id,revision:definition.revision,actions:[]});
 function load(raw){
  if(!raw||raw.schema!==1||raw.id!==definition.id||raw.revision!==definition.revision||!Array.isArray(raw.actions)||raw.actions.length>10000)return null;
  const game=makeGame(definition);for(const action of raw.actions)if(!game.act(action))return null;return game;
 }
 return {
  initial,
  restore:raw=>load(raw)?structuredClone(raw):initial(),
  snapshot:raw=>load(raw)?.snapshot(),
  won:raw=>load(raw)?.snapshot().won===true,
  hint:raw=>{const game=load(raw);game.act({kind:'hint'});return game.snapshot().notice},
  transition(raw,action){
   const game=load(raw);if(!game)throw Error('invalid journal');
   const command=action.kind?action:{kind:action.type};
   if(!game.act(command))return {state:raw,error:'الحركة غير متاحة.'};
   const state={...raw,actions:[...raw.actions,command]},snapshot=game.snapshot();
   return {state,error:snapshot.phase==='error'?snapshot.notice:undefined,message:snapshot.notice,kind:snapshot.phase};
  }
 };
}
