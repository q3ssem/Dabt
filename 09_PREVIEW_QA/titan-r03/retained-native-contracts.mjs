// W02 R15/R16/R17B: test current native contracts rather than overwrite them
// with standalone reviewRestore adapters. No browser/SaveStore claim.
import assert from 'node:assert/strict';
const rows=[
 ['077','P32',{type:'source',index:34}],
 ['047','P33',{type:'source',command:0}],
 ['007','P38',{type:'hour',value:2}],
 ['015','P39',{kind:'ship',index:0}],
 ['021','P40',{type:'shell',args:[0]}],
 ['078','P45',{type:'select',id:0}]
];
let badCount=0,goodCount=0;
for(const [number,id,action] of rows){
 const {createDriver}=await import('../../04_PUZZLES/dragonwar1/'+number+'/driver.mjs');
 const driver=createDriver({target:{ownerDocument:{}},scope:{add(){}},signal:new AbortController().signal,services:{audio:{muted:true,stop(){}}}});
 const initial=driver.serialize();
 assert(driver.validateState(initial),id);
 const result=driver.dispatch(action);
 assert.notEqual(result,false,id);
 const saved=driver.serialize();
 assert.notDeepEqual(saved,initial,id);
 assert(driver.validateState(saved),id);
 const bad=[null,{}, {...saved,schema:99},{...saved,hints:-1},{...saved,hints:4},{...saved,hints:1.5},{...saved,state:null},{...saved,state:[]}];
 if(Array.isArray(saved.state.actions)){
  for(const actions of [null,{},[null],[...saved.state.actions,null],Array(10001).fill({}),[{type:'invalid',kind:'invalid'}],Array(1)])bad.push({...saved,state:{...saved.state,actions}});
 }else{
  for(const patch of [{version:'wrong'},{hour:8},{hour:1.5},{route:[]},{route:[0,1,0,1,9]},{submitted:true,route:Array(5).fill(null)},{hint:4}])bad.push({...saved,state:{...saved.state,...patch}});
 }
 for(const value of bad){
  assert.equal(driver.validateState(value),false,id);
  assert.equal(driver.restore(value),false,id);
  assert.deepEqual(driver.serialize(),saved,id);badCount++;
 }
 for(let i=0;i<10;i++){
  assert(driver.restore(initial),id);assert.deepEqual(driver.serialize(),initial,id);
  assert(driver.restore(saved),id);assert.deepEqual(driver.serialize(),saved,id);goodCount+=2;
 }
 driver.dispose();console.log('PASS',id,number,bad.length,'rejected; 20 exact restores');
}
console.log('PASS retained native contracts',badCount,'malformed saves rejected;',goodCount,'exact restores');
