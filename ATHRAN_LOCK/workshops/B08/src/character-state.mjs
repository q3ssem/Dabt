// Presentation only. The caller must provide a verified engine snapshot and outcome.
// This module never mutates a puzzle, writes progress, or triggers rewards.
export const POSES=Object.freeze({START:'welcome',INTERACT:'thinking',ERROR:'worried',HINT:'curious',SUCCESS:'happy'});
export function projectCharacter(station, snapshot, outcome={kind:'START'}) {
  if (!station || typeof snapshot?.solved!=='boolean') throw new TypeError('normalized validated engine snapshot required');
  const kind=outcome.kind;
  if (!['START','INTERACT','ERROR','HINT','SUCCESS','RESET','RESTORE'].includes(kind)) throw new TypeError('unknown outcome');
  let phase=snapshot.solved?'SUCCESS':kind==='RESET'||kind==='START'?'START':kind==='RESTORE'?(snapshot.hasProgress===true?'INTERACT':'START'):kind==='SUCCESS'?'INTERACT':kind;
  // An unverified success event never reveals the discovery.
  const feedback=typeof outcome.feedback==='string'?outcome.feedback.trim():'';
  const dialogue=phase==='ERROR'?(feedback||'راجع القيد الذي منع الحركة.') : phase==='HINT'?(feedback||station.dialogue.INTERACT):station.dialogue[phase];
  const pose=POSES[phase], asset=station.poses[pose];
  return Object.freeze({phase,pose,character:station.character,name:station.name,dialogue,assetPath:asset.path,portraitPath:station.portrait,discovery:phase==='SUCCESS'?station.artifact:null,transition:phase==='SUCCESS'?station.transition:null});
}
