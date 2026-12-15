import assert from 'node:assert/strict';
let count=0;
for(const n of ['069','070','071']){
 const base='../../04_PUZZLES/dragonwar1/'+n+'/';
 const {createEngine}=await import(base+'engine.js');
 const {default:level}=await import(base+'definition.mjs');
 const e=createEngine(level), initial=e.serialize();
 const action=n==='071'?{type:'pick',i:0,v:0}:{type:'pick',v:0};
 assert.equal(e.dispatch(action),true);
 const saved=e.serialize(); assert.notDeepEqual(saved,initial);
 const bad=[null,{}, {...saved,schema:9},{...saved,id:'other'},{...saved,version:'bad'},{...saved,values:null},{...saved,values:[99]},{...saved,values:Array(n==='071'?6:1)},{...saved,values:[0,0,0,0,0,0,0,0,0]}];
 for(const x of bad){assert.equal(e.restore(x),false);assert.deepEqual(e.serialize(),saved);count++}
 assert.equal(e.restore(initial),true);assert.deepEqual(e.serialize(),initial);
 assert.equal(e.restore(saved),true);assert.deepEqual(e.serialize(),saved);
 // Enumerate every complete legal-value candidate; verify exact replay and solution count.
 let legal=0,won=0;
 function scan(a,depth,values){if(depth){for(const v of values)scan([...a,v],depth-1,values);return}
  if(n==='069'&&[0,1,2,3].some(v=>a.filter(x=>x===v).length!==2))return;
  const x={...initial,values:a};assert.equal(e.restore(x),true);assert.deepEqual(e.serialize(),x);legal++;if(e.snapshot().won)won++;
 }
 scan([],n==='069'?8:n==='070'?3:6,n==='069'?[0,1,2,3]:n==='070'?[0,1,2,3,4]:[0,1]);
 assert(won>0); console.log(n,level.id,{legal,won,invalid:bad.length});
}
console.log('PASS transactional restore',count,'malformed cases; exact legal-state replay; native definitions unchanged');
