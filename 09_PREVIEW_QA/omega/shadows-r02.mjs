import {drawShadows} from '../../04_PUZZLES/dragonwar1/020/shadow-view.js';
import level from '../../04_PUZZLES/dragonwar1/020/definition.mjs';
import {createHash} from 'node:crypto';
const commands=[],hash=()=>createHash('sha256').update(JSON.stringify(commands)).digest('hex');
let reads=0,writes=0,dirty=false,forced=0;
const style=new Proxy({},{set(o,k,v){writes++;dirty=true;o[k]=v;return true}});
const box=props=>new Proxy(props,{get(o,k){if(k.startsWith('offset')){reads++;if(dirty)forced++;dirty=false}return o[k]}});
const ctx=new Proxy({},{get:(o,k)=>(...args)=>commands.push([k,...args]),set(o,k,v){commands.push([k,v]);return true}});
globalThis.window={};
for(const width of [333,348,392]){
 const step=width/level.size;
 const grid=box({offsetWidth:width,offsetHeight:width,children:Array.from({length:level.size**2},(_,i)=>box({offsetWidth:step-2,offsetHeight:step-2,offsetLeft:step*(i%level.size),offsetTop:step*Math.floor(i/level.size)}))});
 const canvas={style,getContext:()=>ctx},board={querySelector:q=>q==='.grid'?grid:canvas};
 for(const dpr of [1,2,3]){
  window.devicePixelRatio=dpr;
  for(const clue of [null,...level.clues]){dirty=false;drawShadows(board,level,clue)}
 }
}
console.log(JSON.stringify({reads,writes,readAfterWrite:forced,commands:commands.length,hash:hash()}));
