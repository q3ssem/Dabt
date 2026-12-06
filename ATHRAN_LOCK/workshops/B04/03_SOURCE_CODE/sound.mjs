// Playback remains owned by the supplied central audio service; one channel at a time.
const ids=new Set(['ml10_10','ml10_11','ml10_12']);
export function eventCue(result,wasSolved){if(!result||typeof result.accepted!=='boolean')throw TypeError('invalid result');if(result.reset)return 'reset';if(result.solved&&!wasSolved)return 'success';if(!result.accepted)return 'error';if(result.hint)return 'hint';return wasSolved?null:'interact';}
export function mountCues({id,services,doc,signal}){
 if(!ids.has(id))throw TypeError('unknown station');let disposed=false,activeMedia,activeEnd;
 const allowed=()=>!disposed&&!signal?.aborted&&!!services?.audio?.play;
 function detach(){if(activeMedia&&activeEnd)activeMedia.removeEventListener?.('ended',activeEnd);activeMedia=undefined;activeEnd=undefined;}
 function playMedia(cue,loop=false,resume=false){if(!allowed())return;detach();const media=doc.createElement('audio');media.src=new URL(`../07_AUDIO/${id}/${cue}.wav`,import.meta.url).href;media.volume=loop?.20:.38;media.loop=loop;activeMedia=media;
  if(resume){activeEnd=()=>{if(activeMedia===media&&allowed())playMedia('ambient',true);};media.addEventListener?.('ended',activeEnd,{once:true});}
  try{Promise.resolve(services.audio.play(media)).then(ok=>{if(ok===false&&activeMedia===media)detach();}).catch(()=>{if(activeMedia===media)detach();});}catch{detach();}
 }
 function dispose(){if(disposed)return;disposed=true;detach();signal?.removeEventListener('abort',dispose);services?.audio?.stop();}
 signal?.addEventListener('abort',dispose,{once:true});
 return Object.freeze({startAmbient(){playMedia('ambient',true);},play(result,wasSolved){if(!allowed())return;const cue=eventCue(result,wasSolved);if(!cue)return;playMedia(cue,false,!result.solved);},dispose});
}
