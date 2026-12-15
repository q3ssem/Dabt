import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import assert from 'node:assert/strict';
import d73 from '../../04_PUZZLES/dragonwar1/011/definition.mjs';
import d74 from '../../04_PUZZLES/dragonwar1/023/definition.mjs';
import {createEngine} from '../../04_PUZZLES/dragonwar1/011/engine.js';
import {create,act} from '../../04_PUZZLES/dragonwar1/023/engine.js';
const hash=b=>createHash('sha256').update(b).digest('hex');
for(const [num,d] of [['011',d73],['023',d74]]){
 const ref=JSON.parse(readFileSync('09_PREVIEW_QA/omega/parity-r02.json'))[num];
 assert.equal(hash(readFileSync('04_PUZZLES/dragonwar1/'+num+'/engine.js')),ref.engine);
 assert.deepEqual(d,ref.definition);
}
for(const id of d73.bank){
 const e=createEngine(d73);assert(e.dispatch({type:'add',id}).ok);const r=createEngine(d73);
 assert(r.restore(e.serialize()));assert.deepEqual(e.snapshot(),r.snapshot());
}
let wins=0;
for(let i=0;i<d74.catalog.length;i++){
 const s=act(create(d74),{type:'pick',args:[i]});assert(s.accepted);
 const check=act(s.state,{type:'check'});assert(check.accepted);if(check.state.won)wins++;
}
assert.equal(wins,1);
console.log('PASS P73/P74 pinned source and full parsed definitions. P73 restores:',d73.bank.length,'P74 selections:',d74.catalog.length);
