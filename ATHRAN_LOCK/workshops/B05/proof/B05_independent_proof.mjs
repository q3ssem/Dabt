import {solved,moves} from '../B05/logic/rules.mjs';
import assert from 'node:assert/strict';
const memo=new Map();function wins(h){const k=h.join(',');if(!memo.has(k))memo.set(k,moves(h).some(x=>!wins(x.after)));return memo.get(k)}
const first=moves([9,7,9]).filter(m=>!wins(m.after));assert.equal(first.length,1);
const grid=[];for(let x=0;x<3;x++)for(let y=0;y<3;y++)for(let z=0;z<2;z++)grid.push([x,y,z]);let tested=0,valid=0;function comb(a,i){if(a.length===10){tested++;if(solved('ml10_14',{cells:a}))valid++;return}for(let j=i;j<=grid.length-(10-a.length);j++)comb([...a,grid[j]],j+1)}comb([],0);assert.equal(tested,43758);assert.equal(valid,1);
function perm(xs){return xs.length?xs.flatMap((x,i)=>perm(xs.filter((_,j)=>j!==i)).map(p=>[x,...p])):[[]]};const ts=perm([0,1,2,3,4,5]);const ws=[];for(let i=0;i<729;i++){let a=Array.from({length:6},(_,j)=>Math.floor(i/3**j)%3);if([0,1,2].every(n=>a.filter(v=>v===n).length===2))ws.push(a)}let wins16=0;for(let t of ts)for(let w of ws)for(let doc of [1,2,3,4])if(solved('ml10_16',{t,w,doc}))wins16++;assert.equal(wins16,1);
console.log(JSON.stringify({ml10_13:{winning_first_moves:first.length,states_checked:memo.size},ml10_14:{tested,solutions:valid},ml10_16:{slot_warehouse_combinations:ts.length*ws.length,with_document:ts.length*ws.length*4,solutions:wins16}},null,2));
