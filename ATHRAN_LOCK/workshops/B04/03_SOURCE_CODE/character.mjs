const poses=Object.freeze({START:'welcome',INTERACT:'thinking',ERROR:'worried',HINT:'curious',SUCCESS:'happy'});
const expected=Object.freeze({ml10_10:'noha',ml10_11:'noha',ml10_12:'roaa'});
export function projectCharacter(stations,stationId,event,availablePaths=new Set()) {
  if(!Object.hasOwn(expected,stationId)||!Object.hasOwn(stations,stationId)) throw new TypeError('invalid station');
  const station=stations[stationId];
  if(station.character!==expected[stationId]||!event||typeof event.solved!=='boolean') throw new TypeError('invalid authoritative event');
  let state;
  switch(event.type){
    case 'START': case 'RESET': if(event.solved) throw new TypeError('invalid start/reset'); state='START';break;
    case 'RESTORE': state=event.solved?'SUCCESS':event.pristine===true?'START':'INTERACT';break;
    case 'INTERACT': if(typeof event.accepted!=='boolean') throw new TypeError('missing action result');state=event.solved?'SUCCESS':event.accepted?'INTERACT':'ERROR';break;
    case 'ERROR': state=event.solved?'SUCCESS':'ERROR';break;
    case 'HINT': state=event.solved?'SUCCESS':'HINT';break;
    case 'SUCCESS': if(!event.solved) throw new TypeError('unconfirmed completion');state='SUCCESS';break;
    default: throw new TypeError('unknown event');
  }
  const pose=poses[state];const intended=`characters/${station.character}-${pose}.webp`;
  const hasPose=availablePaths.has(intended);
  const fallback=`characters/${station.character}_portrait.webp`;
  return Object.freeze({stationId,character:station.character,state,pose,asset:hasPose?intended:availablePaths.has(fallback)?fallback:null,assetStatus:hasPose?'POSE_AVAILABLE':availablePaths.has(fallback)?'PORTRAIT_FALLBACK_POSE_MISSING':'ASSET_MISSING',dialogue:(state==='ERROR'||state==='HINT')&&typeof event.message==='string'&&event.message.trim()?event.message:station.dialogue[state],discovery:state==='SUCCESS'?station.discovery:null});
}
