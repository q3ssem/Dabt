import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import {readFile} from 'node:fs/promises';
const source=await readFile(new URL('../games/polish/victory.js',import.meta.url),'utf8');
function setup(){
 let paused=false,modal=false,id=0;const intervals=new Map();
 const node=()=>({isConnected:true,children:[],setAttribute(){},append(...xs){this.children.push(...xs);},remove(){this.isConnected=false;},querySelector(){return null;}});
 const c={window:{},cleanup:[],document:{hidden:false,createElement:node,querySelector:()=>modal?{}:null},DX:{clock:{paused:()=>paused}},
  setInterval:f=>{intervals.set(++id,f);return id;},clearInterval:i=>intervals.delete(i),setTimeout:()=>++id,clearTimeout(){}};
 vm.runInNewContext(source,c);
 return {c,node,tick(){[...intervals.values()].forEach(f=>f());},pause:v=>paused=v,modal:v=>modal=v,intervals};
}
test('victory advances once after four active seconds and excludes paused, hidden and modal time',()=>{
 const s=setup(),host=s.node();let advances=0;s.c.window.ClassicVictory.queue(host,()=>advances++);
 s.pause(true);s.tick();s.pause(false);s.c.document.hidden=true;s.tick();s.c.document.hidden=false;s.modal(true);s.tick();s.modal(false);
 for(let i=0;i<3;i++)s.tick();assert.equal(advances,0);s.tick();s.tick();assert.equal(advances,1);assert.equal(s.intervals.size,0);
});
test('staying, exiting and cleanup cancel automatic advancement',()=>{
 for(const mode of ['stay','exit','cleanup']){
  const s=setup(),host=s.node();let advances=0;const cancel=s.c.window.ClassicVictory.queue(host,()=>advances++);
  if(mode==='stay')cancel();if(mode==='exit')host.isConnected=false;if(mode==='cleanup')s.c.cleanup.forEach(f=>f());
  for(let i=0;i<6;i++)s.tick();assert.equal(advances,0);assert.equal(s.intervals.size,0);
 }
});
