import {Scope} from './scope.js';
const audioOwners=new WeakMap();
export class Host {
 #epoch=0; #scope; #controller; #driver; #ready=false; #registry; #services; #manifest; #pendingWin=false; #stage=null; #reportedFinal=false; #status={restore:'not-configured',save:'not-configured',reward:false};
 constructor(registry,services={}){this.#registry=registry;this.#services=services;}
 close(){this.#epoch++;const scope=this.#scope,controller=this.#controller;this.#scope=undefined;this.#controller=undefined;this.#driver=undefined;this.#manifest=undefined;this.#ready=false;this.#pendingWin=false;this.#stage=null;this.#reportedFinal=false;try{controller?.abort()}finally{scope?.dispose()}}
 async open(id,target){
  this.close();const epoch=this.#epoch;const entry=this.#registry.get(id);if(!entry)throw new Error('unknown puzzle');let module;const controller=new AbortController();this.#controller=controller;
  try{module=await entry.loader({signal:controller.signal})}catch(e){if(epoch!==this.#epoch)return false;this.close();throw e}if(epoch!==this.#epoch)return false;
  const scope=new Scope();this.#scope=scope;this.#status={restore:'not-configured',save:'not-configured',reward:false};
  try{
   const root=target.ownerDocument.createElement('div');root.className='puzzle-runtime';target.appendChild(root);scope.add(()=>root.remove());
   const audio=this.#services.audio,lease={};const active=()=>!scope.closed&&epoch===this.#epoch;
   if(audio){audioOwners.set(audio,lease);scope.add(()=>{if(audioOwners.get(audio)===lease){audioOwners.delete(audio);audio.stop()}})}
   const allowed=()=>active()&&audioOwners.get(audio)===lease;
   const services=Object.freeze({dispatch:action=>{if(!active())throw new Error('expired puzzle session');return this.dispatch(action)},...(audio?{audio:Object.freeze({play:async media=>allowed()?audio.play(media):false,stop:()=>{if(allowed())audio.stop()}})}:{})});
   const driver=module.createDriver({target:root,scope,signal:controller.signal,services,manifest:entry.manifest});
   if(typeof driver?.dispose==='function')scope.add(()=>driver.dispose());
   for(const key of ['mount','dispose','snapshot','dispatch','isSolved',...(this.#services.save?['serialize','restore','validateState']:[])])if(typeof driver?.[key]!=='function')throw new Error('missing '+key);
   this.#driver=driver;this.#manifest=entry.manifest;
   if(this.#services.save){const saved=this.#services.save.read(id,entry.manifest.version,x=>driver.validateState(x));this.#status.restore=saved.status;if(saved.status==='ok'){driver.restore(saved.state);this.#pendingWin=saved.pendingCompletion===true&&driver.isSolved()===true}}
   await driver.mount();if(!active())return false;this.#ready=true;if(this.#services.stagePolicy){this.#stage=this.#services.stagePolicy(id,driver.serialize());this.#reportedFinal=this.#stage?this.#stage.info().all:driver.isSolved()===true;}if(this.#pendingWin)this.checkpoint();return true;
  }catch(e){if(epoch!==this.#epoch)return false;try{this.close()}catch(cleanup){throw new AggregateError([e,cleanup],'mount and cleanup failed')}throw e;}
 }
 dispatch(action){
  if(!this.#ready)throw new Error('not mounted');const driver=this.#driver,epoch=this.#epoch,before=driver.isSolved()===true;
  if(this.#pendingWin&&this.#services.progress){this.checkpoint();if(this.#pendingWin)throw new Error('pending completion; retry checkpoint before next action');}
  if(this.#stage&&!this.#stage.allow(action)){this.#notify({denied:true});return false;}
  const result=driver.dispatch(action);if(result&&typeof result.then==='function')throw new Error('dispatch must be synchronous');
  if(epoch!==this.#epoch)return result;if(!before&&driver.isSolved()===true)this.#pendingWin=true;if(driver.isSolved()!==true)this.#pendingWin=false;
  this.checkpoint();return result;
 }
 checkpoint(){if(!this.#ready)throw new Error('not mounted');const d=this.#driver,m=this.#manifest,s=this.#services;
  const serialized=s.save?d.serialize():undefined;if(this.#stage&&!this.#stage.info().all&&d.isSolved()===true&&this.#stage.completes(serialized))this.#pendingWin=true;const ok=!s.save||s.save.write(m.id,m.version,serialized,x=>d.validateState(x),this.#pendingWin&&d.isSolved()===true);this.#status.save=s.save?(ok?'ok':'failed'):'not-configured';this.#status.reward=false;
  if(ok&&this.#pendingWin&&d.isSolved()===true&&s.progress){this.#status.reward=s.progress.record(m.id,d);if(this.#status.reward||s.progress.list().includes(m.id)){this.#pendingWin=false;if(s.save&&!s.save.write(m.id,m.version,d.serialize(),x=>d.validateState(x),false))this.#status.save='completion-marker-retained';}}
  if(s.onCheckpoint||this.#stage){let change={earned:[],changed:false};if(this.#stage)change=this.#stage.capture(serialized,ok);const info=this.stageInfo();let event=null;const complete=info?info.all:d.isSolved()===true;const confirmed=ok&&!this.#pendingWin&&(!s.progress||s.progress.list().includes(m.id));if(ok&&!complete)this.#reportedFinal=false;if(complete&&confirmed&&!this.#reportedFinal){this.#reportedFinal=true;event='victory';}else if(!complete&&ok&&change.earned.includes(info?.active))event='stage';else if(ok&&change.changed)event='transition';this.#notify({event,save:this.#status.save,pending:this.#pendingWin});}
  return this.status();
 }
 #notify(extra){try{this.#services.onCheckpoint?.({stage:this.stageInfo(),...extra});}catch(error){console.warn('completion presentation failed',error)}}
 stageInfo(){return this.#ready?this.#stage?.info()??null:null;}
 // Diagnostics are read-only and contain no puzzle identifiers or player state.
 diagnostics(){return Object.freeze({mounted:this.#ready,resources:this.#scope?.stats()??Object.freeze({closed:true,total:0,byKind:Object.freeze({})})});}
 status(){return {...this.#status};}
 snapshot(){return this.#ready?this.#driver.snapshot():undefined;}
}
