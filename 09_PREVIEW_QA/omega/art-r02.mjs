import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import assert from 'node:assert/strict';
import {SaveStore} from '../../02_CORE/save.js';
const packages=JSON.parse(readFileSync('04_PUZZLES/PACKAGE_MANIFESTS.json')).packages;
class Element{
 constructor(){this.dataset={};this.style={};this.children=[];this.classList={toggle(){},contains(){return false}}}
 append(...a){this.children.push(...a)} prepend(...a){this.children.unshift(...a)}
 after(){} setAttribute(k,v){this[k]=String(v)} addEventListener(){}
 querySelector(q){return q==='img'?this.children[0]:new Element()}
}
const doc={defaultView:{},createElement:()=>new Element(),createElementNS:()=>new Element()};
const data=new Map(),store=new SaveStore({getItem:k=>data.get(k)??null,setItem:(k,v)=>data.set(k,v)});
for(const number of ['062','056']){
 const pkg=packages.find(p=>p.number===number),dir='04_PUZZLES/dragonwar1/'+number+'/';
 const assets=new Set(pkg.assets.map(f=>f.path));
 const {mountView}=await import('../../'+dir+'stage-view.mjs'),{createModel}=await import('../../'+dir+'model.mjs');
 for(const f of [...pkg.code,...pkg.assets.filter(a=>a.path.endsWith('style.css')||/\/(L0\d_|identity_)/.test(a.path)&&!a.path.includes('/experience/'))]){
  const bytes=readFileSync(f.path);assert.equal(bytes.length,f.bytes);assert.equal(createHash('sha256').update(bytes).digest('hex'),f.sha256)
 }
 let count=0;
 for(const classic of [false,true])for(const {stageId} of createModel().stages){
  const m=createModel();
  assert(m.dispatch({type:'stage',stageId}).ok);
  if(classic){const x=m.serialize();x.classicIds=[stageId];assert(m.restore(x))}
  const d=m.definition(),view=mountView({root:new Element(),doc,signal:new AbortController().signal,d,asset:p=>{assert(assets.has(dir+'assets/'+p),p);return p},send(){}});
  const render=()=>view.update(m.viewSnapshot(),{},{},m.stageWon());render();
  const action=number==='062'?{type:'move',index:0,x:120,y:135}:{type:'source',command:{type:'node',i:d.edges[0][0]}};
  const attempts=number==='062'?[55,135,215,295,375,455].flatMap(y=>[50,125,200,275,350].map(x=>({...action,x,y}))):[action];assert(attempts.some(a=>m.dispatch(a).ok),stageId+' '+classic);render();
  const x=m.serialize();assert(store.write(pkg.id,pkg.version,x,v=>m.validateState(v)));
  const next=createModel(),saved=store.read(pkg.id,pkg.version,v=>next.validateState(v));
  assert(next.restore(saved.state));assert.deepEqual(next.serialize(),x);
  assert(m.dispatch({type:'undo'}).ok);render();assert(m.dispatch({type:'redo'}).ok);render();
  view.dispose();count++;
 }
 console.log('PASS',pkg.id,count,'production model + view (mock DOM), move, save/reopen, undo/redo, dispose');
}
