// QA ONLY: derive full-solution witnesses from exact staged donor engines.
// Output to a temporary QA directory, never to runtime or deployment.
import {writeFileSync} from 'node:fs';
import {resolve} from 'node:path';
import {pathToFileURL} from 'node:url';
const root=resolve(process.argv[2]),out=process.argv[3];
const load=(n,file)=>import(pathToFileURL(resolve(root,'04_PUZZLES/dragonwar1',n,file)).href);
const tap=selector=>({selector,changes:true});
const select=selector=>({selector,changes:false});
const witnesses={};
function requirePath(path,label){if(!path?.length)throw Error('No verified solution: '+label);return path}
function bfs(initial,key,win,expand,limit=500000){
 const nodes=[{state:initial,prior:-1,action:null}],seen=new Set([key(initial)]);
 for(let k=0;k<nodes.length;k++){
  const {state}=nodes[k];
  if(win(state)){let path=[];for(let i=k;nodes[i].prior>=0;i=nodes[i].prior)path.push(nodes[i].action);return path.reverse()}
  for(const [s,a] of expand(state)){const id=key(s);if(seen.has(id))continue;seen.add(id);nodes.push({state:s,prior:k,action:a});if(nodes.length>limit)throw Error('QA search limit exceeded')}
 }
 return null;
}
const E1=(await load('001','engine.module.mjs')).default;
const path1=requirePath(E1.enumerate().find(E1.win),'pirate');
witnesses.pz_tpath=path1.map(i=>tap('[data-cell="'+i+'"]'));
const E2=(await load('002','engine.module.mjs')).default;
const path2=requirePath(E2.enumerate().find(E2.win),'heart');
witnesses.pz_aheart=path2.map(({line,sign})=>({...tap('[data-line="'+line+'"]'),nth:sign<0?0:1}));
const E8=(await load('008','engine.module.mjs')).default;
let gates=null;
for(let i=0;i<729;i++){let n=i;const a=Array.from({length:6},()=>{let v=n%3+1;n=Math.floor(n/3);return v});if(E8.evaluate(a)?.won){gates=a;break}}
requirePath(gates,'current');
witnesses.pz_aflow=gates.flatMap((v,i)=>[{...select('#river-controls .river-node'),nth:i},{...tap('#gate-editor .opts button'),nth:v-1}]).concat(tap('#submit'));
const E9=await load('009','engine.mjs');
const habits=requirePath(E9.prove().solutions[0],'giants');
witnesses.pz_agiant=habits.flatMap((v,i)=>[...(i?[tap('[data-giant="'+i+'"]')]:[]),tap('[data-habit="'+v.type+'"]'),tap('[data-cell="'+E9.end(v)+'"]')]).concat(tap('#check'));
const E10=await load('010','engine.mjs');
witnesses.pz_aherd=requirePath(E10.solve().path,'herd').map(i=>tap('[data-cell="'+i+'"]'));
const L11=(await load('011','definition.mjs')).default;
const E11=(await load('011','engine.js')).createEngine(L11);
let chronology=[];
for(let i=0;i<L11.layers.length;i++){chronology.push(L11.layers[i].id,...L11.cuts.filter(c=>c.top===i).map(c=>c.id))}
for(const id of chronology)if(!E11.dispatch({type:'add',id}).ok)throw Error('chronology rejected '+id);
if(!E11.snapshot().solved)throw Error('chronology not solved');
witnesses.pz_alayer=chronology.map(id=>tap('#bank [data-id="'+id+'"]'));
const L21=(await load('021','definition.mjs')).default,E21=await load('021','engine.js');
function* perms(a){if(!a.length){yield [];return}for(let i=0;i<a.length;i++)for(const p of perms(a.filter((_,j)=>j!==i)))yield [a[i],...p]}
let shell=null;
const slots=Array.from({length:L21.slotCount},(_,i)=>i).filter(i=>i!==L21.missingSlot);
for(const order of perms(L21.fragments.map((_,i)=>i))){
 for(let note=0;note<L21.notes;note++){
  let state=E21.create(L21),steps=[];
  for(let k=0;k<order.length;k++){for(const [type,i] of [['shell',order[k]],['slot',slots[k]]]){const r=E21.act(state,{type,args:[i]});if(!r.accepted)throw Error('shell rejected');state=r.state;steps.push(tap('[data-action="'+type+':'+i+'"]'))}}
  state=E21.act(state,{type:'note',args:[note]}).state;
  if(E21.act(state,{type:'check'}).state?.won){shell=steps.concat(tap('[data-action="note:'+note+'"]'),tap('#check'));break}
 }
 if(shell)break;
}
witnesses.pz_ashell=requirePath(shell,'shell song');
const L30=(await load('030','definition.mjs')).default,E30=(await load('030','engine.js')).createEngine(L30);
const ice=requirePath(bfs(E30.start(),s=>String(s.pos),E30.win,s=>[0,1,2,3].flatMap(i=>{const r=E30.step(s,{type:'slide',i});return r.ok?[[r.state,i]]:[]})),'ice');
witnesses.pz_ice=ice.map(i=>tap('[data-direction="'+i+'"]'));
const L55=(await load('055','definition.mjs')).default,{Engine}=await load('055','engine.js');
const soko=requirePath(bfs({player:L55.player,boxes:L55.boxes},s=>s.player+':'+s.boxes.slice().sort((a,b)=>a-b).join(','),s=>s.boxes.every(b=>L55.goals.includes(b)),s=>['u','d','l','r'].flatMap(d=>{const e=new Engine(L55);e.player=s.player;e.boxes=[...s.boxes];if(!e.act({type:'move',d}).ok||e.deadlock())return [];return [[{player:e.player,boxes:e.boxes},e.player]]})), 'sokoban');
witnesses.pz_soko=soko.map(i=>tap('[data-i="'+i+'"]'));
const L77=(await load('077','definition.mjs')).default,E77=(await load('077','engine.js')).createEngine(L77);
const tide=requirePath(bfs(E77.initial(),s=>s.p+':'+s.t%24,E77.won,s=>[s.p,s.p-1,s.p+1,s.p-L77.width,s.p+L77.width].flatMap(i=>{const r=E77.act(s,i);return r.ok?[[r.state,i]]:[]})),'tide');
witnesses.pz_ytide=tide.map(i=>tap('[data-cell="'+i+'"]'));
if(Object.keys(witnesses).length!==10)throw Error('incomplete witnesses');
writeFileSync(out,JSON.stringify(witnesses,null,2));
console.log('QA solver verified paths:',Object.entries(witnesses).map(([id,a])=>[id,a.length]));
