import assert from 'node:assert/strict';
const cases={
 '046':[{type:'swap',a:0,b:1}],
 '045':[{type:'door',i:2},{type:'truth',i:0,value:1}],
 '081':[{type:'pluck',note:2},{type:'pluck',note:3}],
 '082':[{type:'challenge',mode:'expert'},{type:'take',pile:0,count:1}],
 '084':[{type:'slot',i:0},{type:'slot',i:1}],
 '086':[{type:'challenge',i:1},{type:'tool',i:0},{type:'socket',i:2}]
};
let rejected=0,restored=0;
for(const [n,actions] of Object.entries(cases)){
 const base='../../04_PUZZLES/dragonwar1/'+n+'/';
 const m=await import(base+'engine.js'), {default:level}=await import(base+'definition.mjs');
 const create=()=>m.create?m.create(level):m.createEngine(level,m.rules);
 const e=create(),initial=e.serialize(),initialView=e.snapshot();
 for(const action of actions){const r=e.dispatch(action);assert(r===true||r.ok===true||r.accepted===true)}
 const saved=e.serialize(),view=e.snapshot();
 assert.notDeepEqual(saved,initial);
 const invalid=[null,{}, {...saved,actions:null},{...saved,actions:[null]},{...saved,actions:[...saved.actions,{type:'invalid'}]},{...saved,actions:Array(100001).fill(null)},{...saved,actions:Array(1)},{...saved,actions:[...saved.actions,null]}];
 const wrong={...saved};if('schemaVersion' in wrong)wrong.schemaVersion=999;else wrong.schema=999;invalid.push(wrong);
 for(const bad of invalid){assert.equal(e.restore(bad),false,n);assert.deepEqual(e.serialize(),saved,n);assert.deepEqual(e.snapshot(),view,n);rejected++}
 for(let i=0;i<10;i++){
 assert.equal(e.restore(initial),true);assert.deepEqual(e.snapshot(),initialView);
 assert.equal(e.restore(saved),true);assert.deepEqual(e.snapshot(),view);assert.deepEqual(e.serialize(),saved);
 const fresh=create();assert.equal(fresh.restore(saved),true);assert.deepEqual(fresh.snapshot(),view);restored+=3;
 }
 console.log(n,level.id??level.puzzleId,'PASS 9 rejected, 30 exact restores');
}
console.log('PASS',rejected,'malformed logs rejected,',restored,'exact restore operations');
