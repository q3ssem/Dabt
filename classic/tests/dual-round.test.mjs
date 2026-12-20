import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import {readFile} from 'node:fs/promises';
const source=await readFile(new URL('../runtime/LEGACY_NEURO/engine-core.js',import.meta.url),'utf8');
const runner=source.slice(source.indexOf('function runDual()'),source.indexOf('/* ---------- polyomino helpers'));
test('dual completes a scored round, ignores warmup and duplicate input, and retains progression',()=>{
 const nodes=new Map(),intervals=[];let output,now=0;
 const make=()=>({textContent:'',style:{},disabled:false,children:[],attrs:{},classList:{add(){},remove(){}},setAttribute(k,v){this.attrs[k]=v;},appendChild(c){this.children.push(c);},contains(){return true;}});
 const $=id=>{if(!nodes.has(id))nodes.set(id,make());return nodes.get(id);};
 const ctx={$,S:{st:{lv:{dual:1}}},document:{createElement:make},hudHTML:()=>'',cleanup:[],keyH:null,
  rnd:()=>0,Math:Object.create(Math),performance:{now:()=>now},sfx:{ok(){},bad(){},lit(){}},floatAt(){},relPos:()=>[0,0],
  later(){},every:(fn,ms)=>intervals.push({fn,ms}),stopAll(){ctx.cleanup.forEach(f=>f());}};
 ctx.Math.random=()=>0;
 vm.createContext(ctx);vm.runInContext(runner+';runDual()(result=>resultSink(result));',Object.assign(ctx,{resultSink:r=>output=r}));
 assert.equal($('#bp').disabled,true);$('#bp').onclick();assert.equal($('#sc').textContent,'');
 const step=intervals.find(i=>i.ms===2600).fn;
 for(let i=1;i<22;i++){
  now=i*2600;step();assert.equal($('#bp').disabled,false);
  $('#bp').onclick();$('#bp').onclick();$('#bl').onclick();$('#bl').onclick();
  assert.equal($('#bp').attrs['aria-pressed'],'true');
 }
 now=22*2600;step();
 assert.equal(output.pts,42*25);assert.equal(output.metric,1);assert.equal(ctx.S.st.lv.dual,2);
 const score=$('#sc').textContent;$('#bp').onclick();assert.equal($('#sc').textContent,score);
});
