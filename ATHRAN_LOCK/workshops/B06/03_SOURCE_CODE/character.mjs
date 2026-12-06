import {dialogue} from './dialogue.mjs';
export const POSE=Object.freeze({START:'welcome',INTERACT:'thinking',ERROR:'worried',HINT:'curious',SUCCESS:'happy'});
export const names={noha:'نهى',ward:'ورد',roaa:'رواء'};
export function scene(station,event,solved,detail=''){
 const d=dialogue[station];if(!d)throw Error('station');
 const phase=solved?'SUCCESS':event==='RESET'?'START':event==='RESTORE'?'INTERACT':event;
 if(!Object.hasOwn(POSE,phase)||(!solved&&phase==='SUCCESS'))throw Error('invalid transition');
 return Object.freeze({station,hero:d.hero,name:names[d.hero],phase,pose:POSE[phase],text:d[phase]??detail,reveal:solved?d.reveal:null,transition:solved?d.transition:null});
}
export function portraitURL(hero){return new URL(`../05_SEPARATED_ASSETS/characters/${hero}_portrait.webp`,import.meta.url).href}
export function poseURL(hero,pose){return new URL(`../05_SEPARATED_ASSETS/characters/${hero}-${pose}.webp`,import.meta.url).href}
// The availability set is populated ONLY by verified local assets. No synthetic pose fallback.
export function imageFor(s,available=new Set()){const k=`${s.hero}-${s.pose}`;return {url:available.has(k)?poseURL(s.hero,s.pose):portraitURL(s.hero),actualPose:available.has(k),requestedPose:s.pose}}
