import {makeSession,IDS} from '../logic/rules.mjs';
import {mountCharacter,characterModel} from '../character.mjs';
// Lab-only identities, never register in the central campaign.
export const labId=id=>`pz_b05_lab_${id}`;
export function createDriver({target,scope,signal,services,manifest}){
 const id=IDS.find(x=>labId(x)===manifest.id);if(!id)throw new Error('unknown B05 lab id');
 const session=makeSession(id);let event={kind:'START',solved:false},guide,closed=false;
 const sounds=new Map();
 function cue(kind){if(!services.audio||!['INTERACT','ERROR','HINT','SUCCESS'].includes(kind))return;if(!sounds.has(kind)){const a=target.ownerDocument.createElement('audio');a.src=new URL(`../assets/audio/${id}_${kind.toLowerCase()}.wav`,import.meta.url).href;a.preload='none';sounds.set(kind,a);}void services.audio.play(sounds.get(kind));}
 // Only the Host calls dispatch; application forwards actual input via Host.dispatch.
 const show=()=>{if(guide&&!closed)guide.update(event);};
 return Object.freeze({mount(){if(closed||signal.aborted)throw new Error('closed');guide=mountCharacter(target,id,{signal});show();},dispose(){if(closed)return;closed=true;guide?.dispose();services.audio?.stop();for(const a of sounds.values()){a.removeAttribute('src');}sounds.clear();},snapshot(){return {stationId:id,state:session.snapshot(),character:characterModel(id,event),solved:session.isSolved()};},dispatch(action){if(closed||signal.aborted)throw new Error('closed');const wasSolved=session.isSolved();event=session.dispatch(action);show();if(event.kind==='RESET')services.audio?.stop();else if(!wasSolved)cue(event.kind);return event;},isSolved:session.isSolved,serialize:session.serialize,validateState:session.validateState,restore(data){if(closed)throw new Error('closed');event=session.restore(data);show();return event;}});
}
