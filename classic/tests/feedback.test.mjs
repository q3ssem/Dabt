import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import {readFile} from 'node:fs/promises';
import {games} from '../src/catalog.js';
const source=await readFile(new URL('../games/polish/feedback.js',import.meta.url),'utf8');
function setup(id){
 const oscillators=[],events={};const gain=()=>({gain:{setValueAtTime(){},exponentialRampToValueAtTime(){}},connect(){},disconnect(){}});
 const context={URLSearchParams,location:{search:'?game='+id},window:{__ML_CLASSIC_IDS:games.map(g=>g.id)},
  DX:{hush(){}},S:{st:{mute:false}},document:{hidden:false,addEventListener:(k,f)=>events[k]=f},
  addEventListener:(k,f)=>events[k]=f,audioOK:()=>true,MASTER:{},sfx:{},
  AC:{currentTime:4,createGain:gain,createOscillator(){const o={frequency:{},connect(){},disconnect(){this.disconnected=true;},start(t){this.started=t;},stop(){this.stopped=true;}};oscillators.push(o);return o;}}};
 vm.runInNewContext(source,context);return {context,oscillators,events};
}
test('all forty games have distinct success voices without changing stimulus functions',()=>{
 const roots=[];
 for(const game of games){const {context:c,oscillators:o}=setup(game.id);c.sfx.ok(1);roots.push(o[0].frequency.value);assert.equal(o.length,2);assert.equal(c.sfx.lit,undefined);assert.equal(c.sfx.tick,undefined);}
 assert.equal(new Set(roots).size,40);
});
test('mute and hidden pages allocate no feedback audio; hush stops voices and ended nodes disconnect',()=>{
 const {context:c,oscillators:o}=setup('dual');c.S.st.mute=true;c.sfx.win();assert.equal(o.length,0);
 c.S.st.mute=false;c.document.hidden=true;c.sfx.bad();assert.equal(o.length,0);
 c.document.hidden=false;c.sfx.win();assert.equal(o.length,4);c.DX.hush();assert.ok(o.every(n=>n.stopped));
 o.forEach(n=>n.onended());assert.ok(o.every(n=>n.disconnected));
});
