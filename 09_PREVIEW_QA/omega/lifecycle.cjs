const vm=require('node:vm'),fs=require('node:fs'),assert=require('node:assert/strict'),path=require('node:path');
const source=fs.readFileSync(path.join(__dirname,'../../NEUROGENESIS/classic-play.js'),'utf8').replace("import('../03_APPLICATION/experience/experience.mjs')",'loadModule()');
const flush=()=>new Promise(r=>setImmediate(r));
let count=0;
const check=(name,fn)=>{fn();count++;console.log('PASS',name)};
function setup(nocd=false){
 const events=[],messages=[],calls=[],keyboard={};
 let resolveModule,resolveStart,rejectStart,dialog=null,resumeListener=null,activeSettings;
 let storeValue=null;
 const modulePromise=new Promise(r=>resolveModule=r),startPromise=new Promise((r,j)=>{resolveStart=r;rejectStart=j});
 class Button {constructor(){this.isConnected=true;this.disabled=false}focus(){doc.activeElement=this}}
 const bar={inert:false},stage={inert:false},pause=new Button(),resume=new Button(),exit=new Button();
 pause.closest=s=>{assert.equal(s,'.pbar');return bar};
 const elements={'classic-loading':{hidden:false,querySelector:()=>({}),append:()=>{}},play:{hidden:false},go:{},quit:{},dxPauseBtn:pause,stage};
 const doc={
  baseURI:'https://test.invalid/LEGACY_NEURO/',getElementById:k=>elements[k],documentElement:{dataset:{}},activeElement:pause,
  createElement:()=>({}),querySelector:s=>s==='#play .dx-pause'?dialog:null,
  addEventListener:(type,handler)=>{keyboard[type]=handler}
 };
 const audio={state:'running',close(){calls.push('closeAC');this.state='closed';return Promise.resolve()}};
 const uxe=Object.fromEntries(['stop','leave','release','beginMeasurement','endMeasurement','fromClassic'].map(n=>[n,(...args)=>calls.push([n,...args])]));
 const ctx={
  URL,URLSearchParams,performance,Promise,queueMicrotask,HTMLButtonElement:Button,
  location:{search:'?game=juggle',origin:'https://test.invalid'},document:doc,
  parent:{postMessage:x=>messages.push(x.type)},GM:{juggle:{nocd,run(){calls.push('run');return 42}}},
  startRun:()=>startPromise,closePlay:()=>calls.push('oldClose'),countdown:()=>calls.push('countdown'),runQuiz:()=>calls.push('quiz'),
  finish:x=>{calls.push(['finish',x]);return x},stopAll:()=>calls.push('stopAll'),
  DX:{hush:()=>calls.push('hush'),pause(){dialog={addEventListener:(type,fn)=>{assert.equal(type,'click');resumeListener=fn},querySelectorAll:()=>[resume,exit]};resume.focus()}},
  AC:audio,S:{st:{mute:false}},audioOK:Object.assign(()=>true,{t:17}),clearTimeout:x=>calls.push(['clearTimeout',x]),localStorage:{getItem:()=>storeValue},
  dispatchEvent:e=>events.push(e.detail.phase),CustomEvent:class {constructor(n,o){this.detail=o.detail}},addEventListener:()=>{},loadModule:()=>modulePromise
 };
 ctx.window=ctx;ctx.__ML_CLASSIC_IDS=['juggle'];vm.createContext(ctx);vm.runInContext(source,ctx);
 return {ctx,resolveModule:()=>resolveModule({loadExperience:({settings})=>{activeSettings=settings;return Promise.resolve(uxe)}}),resolveStart,rejectStart,calls,messages,events,checkSettings:value=>{storeValue=value;return activeSettings()},pauseGate:{bar,stage,pause,resume,exit,doc,keyboard,close(){dialog=null;resumeListener()}}}
}
(async()=>{
 let a=setup();
 a.resolveModule();a.resolveStart();await flush();
 check('ready once',()=>assert.deepEqual(a.messages,['mindlab-classic-ready']));
 check('legacy mute survives global setting parse fallback',()=>{
  a.ctx.S.st.mute=true;
  assert.equal(a.checkSettings('broken').sound,false);
  assert.equal(a.checkSettings('{"sound":true,"effects":true}').sound,false);
  a.ctx.S.st.mute=false;
 });
 check('global sound and effects remain independent',()=>{
  const sound=a.checkSettings('{"sound":false,"effects":true}');
  assert.equal(sound.sound,false);assert.equal(sound.effects,true);
  const effects=a.checkSettings('{"sound":true,"effects":false}');
  assert.equal(effects.sound,true);assert.equal(effects.effects,false);
 });
 const g=a.pauseGate;
 g.pause.onclick();
 check('pause isolates actual stage and bar',()=>{assert(g.stage.inert);assert(g.bar.inert);assert.equal(g.doc.activeElement,g.resume)});
 let prevented=false,stopped=false;
 g.keyboard.keydown({key:'Tab',shiftKey:true,preventDefault(){prevented=true},stopPropagation(){stopped=true}});
 check('shift-tab remains inside the paused dialog',()=>{assert(prevented&&stopped);assert.equal(g.doc.activeElement,g.exit)});
 g.close();await flush();
 check('resume restores stage, bar and original focus',()=>{assert(!g.stage.inert);assert(!g.bar.inert);assert.equal(g.doc.activeElement,g.pause)});
 a.ctx.countdown();
 check('neutral start',()=>assert.deepEqual(a.events,['start']));
 check('engine run unchanged',()=>assert.equal(a.ctx.GM.juggle.run(),42));
 check('measurement begins',()=>assert(a.calls.some(x=>Array.isArray(x)&&x[0]==='beginMeasurement')));
 check('result passed through',()=>assert.equal(a.ctx.finish(17),17));
 check('neutral finish',()=>assert.deepEqual(a.events,['start','end']));
 a.ctx.closePlay();a.ctx.mindlabClassicDispose();
 check('close message once',()=>assert.equal(a.messages.filter(x=>x==='mindlab-classic-close').length,1));
 for(const k of ['stopAll','hush','closeAC'])check('dispose '+k+' once',()=>assert.equal(a.calls.filter(x=>x===k).length,1));
 for(const k of ['stop','leave','release'])check('UXE '+k+' once',()=>assert.equal(a.calls.filter(x=>Array.isArray(x)&&x[0]===k).length,1));
 check('clear idle timer',()=>assert(a.calls.some(x=>Array.isArray(x)&&x[0]==='clearTimeout'&&x[1]===17)));
 let b=setup();b.ctx.mindlabClassicDispose();b.resolveModule();b.resolveStart();await flush();
 check('late ready suppressed',()=>assert.equal(b.messages.length,0));
 check('late UXE released',()=>assert(b.calls.some(x=>Array.isArray(x)&&x[0]==='release')));
 let c=setup(true);c.ctx.countdown();c.resolveModule();await flush();
 check('late UXE respects active measurement',()=>assert(c.calls.some(x=>Array.isArray(x)&&x[0]==='beginMeasurement')));
 check('no entry replay on late load',()=>assert(!c.calls.some(x=>Array.isArray(x)&&x[0]==='fromClassic')));
 let d=setup();d.ctx.mindlabClassicDispose();d.rejectStart(Error('late'));await flush();
 check('late startup failure suppressed',()=>assert.equal(d.messages.length,0));
 console.log(`${count}/${count} PASS (isolated mocked lifecycle, not integrated browser QA)`);
})().catch(e=>{console.error(e);process.exitCode=1});
