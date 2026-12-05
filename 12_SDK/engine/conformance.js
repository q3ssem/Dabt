// R04.36 — engine conformance suite (TITAN). Runs a real Host session against an engine
// module and its levels: lifecycle, no early win, scripted solution reaches the win, invalid
// actions rejected, save/restore round trip through SaveStore, garbage state refused,
// synchronous dispatch, cleanup after close, repeated open/close without leaks.
import {Registry} from '../../02_CORE/registry.js';
import {Host} from '../../02_CORE/host.js';
import {SaveStore} from '../../02_CORE/save.js';
import {Progress} from '../../02_CORE/progress.js';
export async function runConformance(engineModule,{levels,solutionFor,invalidAction={type:'noop-invalid'},doc,cycles=20}){
 const results=[],fail=(name,detail)=>results.push({check:name,pass:false,detail}),pass=name=>results.push({check:name,pass:true});
 const container=doc.createElement('div');doc.body.append(container);
 for(const [index,level] of levels.entries()){
  // Fresh storage per level: progress and saves of one level never satisfy another.
  const mem=new Map(),storage={getItem:k=>mem.get(k)??null,setItem:(k,v)=>mem.set(k,String(v))};
  const id=engineModule.id,registry=new Registry(),progress=new Progress(storage);
  registry.register({id,version:'L'+index},async()=>({createDriver:ctx=>engineModule.createDriver({...ctx,level})}));
  const host=new Host(registry,{save:new SaveStore(storage),progress});
  try{
   if(!(await host.open(id,container)))throw Error('open failed');
   if(host.diagnostics().mounted!==true)throw Error('not mounted');
   const before=JSON.stringify(host.snapshot());
   const bad=host.dispatch(invalidAction);if(bad?.ok!==false||JSON.stringify(host.snapshot())!==before)throw Error('invalid action changed state');
   const steps=solutionFor(level);if(!Array.isArray(steps)||!steps.length)throw Error('no scripted solution');
   const half=Math.floor(steps.length/2);
   for(const a of steps.slice(0,half)){host.dispatch(a);}
   if(steps.length>1&&progress.list().includes(id))throw Error('early win recorded');
   const mid=JSON.stringify(host.snapshot());host.close();
   if(container.childElementCount!==0)throw Error('DOM left after close');
   if(!(await host.open(id,container)))throw Error('reopen failed');
   if(JSON.stringify(host.snapshot())!==mid)throw Error('save/restore mismatch');
   for(const a of steps.slice(half))host.dispatch(a);
   if(!progress.list().includes(id))throw Error('scripted solution did not win');
   host.close();pass('level '+index);
  }catch(e){host.close();fail('level '+index,String(e.message))}
 }
 // Garbage state is refused by validateState.
 {const d=engineModule.createDriver({target:container,scope:{add(){}},signal:new AbortController().signal,services:{dispatch(){}},level:levels[0]});
  (!d.validateState({schema:1,state:{garbage:true}})&&!d.validateState(null)?pass:fail)('validateState refuses garbage');}
 // Repeated sessions leave no DOM.
 {const registry=new Registry();registry.register({id:engineModule.id,version:'cycle'},async()=>({createDriver:ctx=>engineModule.createDriver({...ctx,level:levels[0]})}));const host=new Host(registry,{});
  for(let i=0;i<cycles;i++){await host.open(engineModule.id,container);host.close();}
  (container.childElementCount===0?pass:fail)(cycles+' open/close cycles without DOM leak');}
 container.remove();
 return {engine:engineModule.id,pass:results.every(r=>r.pass),results};
}
