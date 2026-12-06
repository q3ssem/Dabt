// Only the central audio lease plays audio. No parallel channels, timers, or private storage.
export function createStationAudio({station,scope,signal,service,makeAudio,enabled=()=>true}){
 let disposed=false,epoch=0,release=null,solved=false;
 const valid=()=>!disposed&&!signal.aborted&&!scope.closed&&!!service&&enabled();
 const clear=()=>{if(release){release();release=null}};
 const stop=()=>{epoch++;clear();service?.stop()};
 function play(name,loop=false){if(!valid())return;const e=++epoch;clear();const audio=makeAudio(station,name);audio.loop=loop;
  if(!loop&&name!=='success')release=scope.listen(audio,'ended',()=>{if(e===epoch&&valid()&&!solved)ambient()},{once:true});
  Promise.resolve(service.play(audio)).then(ok=>{if(!ok&&e===epoch)clear()}).catch(()=>{if(e===epoch)clear()});
 }
 function ambient(){if(!solved)play('ambience',true)}
 return {ambient,event(phase){solved=phase==='SUCCESS';const name={INTERACT:'move',ERROR:'error',HINT:'hint',SUCCESS:'success',START:'reset'}[phase];if(name)play(name)},stop,restore(won){solved=won;if(won)stop()},dispose(){if(disposed)return;disposed=true;stop()}};
}
