import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import vm from 'node:vm';
const source=await readFile(new URL('../games/bridge.js',import.meta.url),'utf8');
function player({active=true,countdown=false,alreadyPaused=false}={}){
 const handlers={},state={paused:alreadyPaused,cover:alreadyPaused,saves:0,pauseCalls:0,resumes:0,hush:0};
 const stage={inert:false},bar={inert:false},pauseButton={closest:()=>bar},cover={addEventListener(){},querySelectorAll:()=>[]};
 const elements={dxPauseBtn:pauseButton,stage,quit:{},play:{hidden:false},go:{},'classic-loading':{hidden:false}};
 const document={documentElement:{dataset:{}},activeElement:null,getElementById:id=>elements[id],addEventListener(){},querySelector:selector=>selector==='#stage .cd'&&countdown?{}:selector==='#dxResume'&&state.cover?{click(){state.resumes++;state.cover=false;state.paused=false;}}:selector==='#play .dx-pause'&&state.cover?cover:null};
 const parent={postMessage(){}};const context={document,parent,location:{search:'?game=dual&theme=light&textSize=large',origin:'https://example.test'},URLSearchParams,HTMLButtonElement:class{},queueMicrotask,DX:{clock:{paused:()=>state.paused},inRound:()=>active,pause(){state.pauseCalls++;state.paused=true;state.cover=true;},hush(){state.hush++;}},S:{st:{},save(){state.saves++;}},GM:{dual:{}},startRun(){},showIntro(){},stopAll(){},closePlay(){},addEventListener(type,fn){(handlers[type]??=[]).push(fn);}};
 context.window=context;context.__ML_CLASSIC_IDS=['dual'];vm.runInNewContext(source,context);
 return {state,context,send(data,trusted=true){for(const fn of handlers.message||[])fn({source:trusted?parent:{},origin:'https://example.test',data});}};
}
test('settings pauses an active round once and resumes only its own pause',()=>{
 const p=player();p.send({type:'classic:settings-open'});p.send({type:'classic:settings-open'});assert.equal(p.state.pauseCalls,1);p.send({type:'classic:settings-close'});assert.equal(p.state.resumes,1);assert.equal(p.state.paused,false);
 const paused=player({alreadyPaused:true});paused.send({type:'classic:settings-open'});paused.send({type:'classic:settings-close'});assert.equal(paused.state.resumes,0);assert.equal(paused.state.paused,true);
 const counting=player({active:false,countdown:true});counting.send({type:'classic:settings-open'});assert.equal(counting.state.pauseCalls,1);counting.send({type:'classic:settings-close'});assert.equal(counting.state.resumes,1);
 const intro=player({active:false});intro.send({type:'classic:settings-open'});assert.equal(intro.state.pauseCalls,0);
});
test('live settings apply to the player only from its parent',()=>{
 const p=player();const pref={type:'classic:preferences',theme:'dark',textSize:'xlarge',reducedMotion:true,muted:true};p.send(pref,false);assert.equal(p.context.document.documentElement.dataset.shellTheme,'light');p.send(pref);assert.equal(p.context.document.documentElement.dataset.shellTheme,'dark');assert.equal(p.context.document.documentElement.dataset.textSize,'xlarge');assert.equal(p.context.document.documentElement.dataset.motion,'reduce');assert.equal(p.context.S.st.mute,true);assert.equal(p.state.hush,1);
});
