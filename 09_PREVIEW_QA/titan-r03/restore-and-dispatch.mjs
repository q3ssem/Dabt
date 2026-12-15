import assert from 'node:assert/strict';
let rejected=0,restored=0;
for(const n of ['062','056']){
 const {createDriver}=await import('../../04_PUZZLES/dragonwar1/'+n+'/driver.mjs');
 let stops=0;
 const d=createDriver({target:{ownerDocument:{}},scope:{add(){}},signal:new AbortController().signal,services:{audio:{stop(){stops++}}}});
 const initial=d.serialize();
 for(const x of [null,undefined,0,1,'reset',true,[],{}, {type:null},{type:7}]){
  assert.equal(d.dispatch(x),false,n);assert.deepEqual(d.serialize(),initial,n);assert.equal(stops,0,n);rejected++;
 }
 assert.equal(d.dispatch({type:'reset'}).accepted,true);
 assert.equal(stops,1);
 d.dispose();
 console.log('PASS invalid dispatch',n,10,'inputs rejected before view or audio');
}
const {createEngine,rules,solve}=await import('../../04_PUZZLES/dragonwar1/083/engine.js');
const {default:level}=await import('../../04_PUZZLES/dragonwar1/083/definition.mjs');
for(const mode of ['classic','expert']){
 const e=createEngine(level,rules),initial=e.serialize();
 if(mode==='expert')assert(e.dispatch({type:'challenge',mode}).ok);
 const path=solve(mode==='expert'?{...level,...level.expert}:level);
 assert(path?.length>0,mode);
 assert(e.dispatch({type:'move',cell:path[0]}).ok);
 const saved=e.serialize(),state=e.snapshot();
 for(const bad of [null,{}, {...saved,schema:999},{...saved,actions:null},{...saved,actions:[null]},{...saved,actions:[...saved.actions,{type:'move',cell:-1}]},{...saved,actions:[...saved.actions,{type:'challenge',mode:'classic'}]},{...saved,actions:Array(301).fill(null)},{...saved,actions:Array(1)}]){
  assert.equal(e.restore(bad),false,mode);assert.deepEqual(e.serialize(),saved);assert.deepEqual(e.snapshot(),state);rejected++;
 }
 for(let i=0;i<10;i++){assert(e.restore(initial));assert(e.restore(saved));assert.deepEqual(e.snapshot(),state);restored+=2}
 for(const cell of path.slice(1))assert(e.dispatch({type:'move',cell}).ok);
 assert(e.isSolved());
 const terminal=e.serialize(),terminalState=e.snapshot();
 assert.equal(e.restore({...terminal,actions:[...terminal.actions,{type:'move',cell:level.goal}]}),false);rejected++;
 assert.deepEqual(e.serialize(),terminal);assert.deepEqual(e.snapshot(),terminalState);
 assert(e.restore(terminal));assert(e.isSolved());restored++;
 console.log('PASS P43',mode,path.length,'moves, terminal and transactional restore');
}
console.log('PASS',rejected,'invalid inputs;',restored,'exact restore operations; source definitions untouched');
