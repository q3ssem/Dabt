import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import {readFile} from 'node:fs/promises';
const source=await readFile(new URL('../runtime/LEGACY_NEURO/engine-core.js',import.meta.url),'utf8');
const generator=source.slice(source.indexOf('function makeReverseSpan()'),source.indexOf('function makeDeduction()'));
function question(){
 const digits=[...'١٢٣٤٥٦٧٨٩'].map(v=>({dataset:{digit:v}}));
 const nodes={'.span-slots':{},'[data-submit]':{},'[data-delete]':{},'.span-status':{classList:{add(){}}}};
 const box={querySelector:s=>nodes[s],querySelectorAll:()=>digits};let next=0,submitted=[];
 const c={pick:a=>a[next++%a.length],shuffle:a=>a,$:()=>nodes['.span-status']};vm.createContext(c);
 const q=vm.runInContext(generator+';makeReverseSpan()(3)',c);q.mount({querySelector:()=>box},{answer:i=>submitted.push(i)});
 return {q,nodes,digits,submitted,key(k){q.inputKey({key:k,preventDefault(){}});}};
}
test('reverse-span keypad submits the reversed sequence once, with deletion and repeated digits',()=>{
 const s=question();s.key('3');s.key('2');s.key('9');s.key('Backspace');s.key('1');s.key('Enter');s.key('Enter');
 assert.deepEqual(s.submitted,[s.q.ans]);assert.equal(s.nodes['[data-submit]'].disabled,true);
});
test('reverse-span incomplete entry does not score and wrong order uses the existing incorrect-answer path',()=>{
 const s=question();s.key('1');s.key('Enter');assert.equal(s.submitted.length,0);s.key('2');s.key('3');s.key('Enter');
 assert.equal(s.submitted.length,1);assert.notEqual(s.submitted[0],s.q.ans);
});
