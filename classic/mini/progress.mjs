// Mini stages live in a separate namespace from Classic preferences, scores and saves.
export function createProgress(storage,game){
 const key='classic-mini:r02:'+game;
 let memory={version:1,last:null,stages:{}};
 try{const s=JSON.parse(storage?.getItem(key)||'null');if(s?.version===1&&s.stages&&typeof s.stages==='object'&&!Array.isArray(s.stages))memory=s;}catch{}
 return {
  read:()=>structuredClone(memory),
  write(stage,state,won=false){
   if(!/^[a-z0-9_-]+$/i.test(stage)||['__proto__','constructor','prototype'].includes(stage))throw Error('Invalid stage id');
   const prior=Object.hasOwn(memory.stages,stage)?memory.stages[stage]:null;
   const next={version:1,last:stage,stages:{...memory.stages,[stage]:{state:structuredClone(state),complete:won||prior?.complete===true}}};
   memory=next;
   try{if(!storage)return false;storage.setItem(key,JSON.stringify(next));return true;}catch{return false;}
  }
 };
}
