const leads={ml10_04:'noha',ml10_05:'ward',ml10_06:'noha'};
const pose={START:'welcome',INTERACT:'thinking',ERROR:'worried',HINT:'curious',SUCCESS:'happy',RESET:'welcome',RESTORE:'thinking'};
const messages={ml10_04:{INTERACT:'نصف الذراع يغير العزم، ولو لم يتغير الوزن.',ERROR:'راجع علاقة العزم أو الكتلة المكررة.'},ml10_05:{INTERACT:'هذا الحدث وقع بالتزامن، لا بعده.',ERROR:'تحقق من النافذة ومصدر الشهادة.'},ml10_06:{INTERACT:'لو وقفنا هنا لرأينا الشاهد الآخر خلف العمود.',ERROR:'راجع الاحتجاب أو الموضع المشغول.'}};
export function presentationFor(id,s,info,availablePoses=[]){
 const event=s.solved?'SUCCESS':s.event;const character=leads[id];if(!character)throw Error('station');const desired=pose[event]??'welcome';const key=character+'-'+desired;
 return {event,character,desired,poseAvailable:availablePoses.includes(key),asset:availablePoses.includes(key)?key+'.webp':character+'_portrait.webp',dialogue:event==='SUCCESS'?info.win:event==='HINT'?(s.hint?.text??s.hint):messages[id][event]??info.enter};
}
// Central audio owns playback. No parallel audio loops or local reward/save.
export function audioCueFor(s,action,result){if(action.type==='reset')return 'thinking_loop';if(result.accepted===false&&s.event!=='ERROR')return null;if(s.solved&&s.event==='SUCCESS')return 'success';return ({INTERACT:'interact',ERROR:'error',HINT:'hint'})[s.event]??null;}
export function playCue(services,doc,id,cue){if(!cue||!services.audio||!doc.defaultView?.Audio)return false;const media=new doc.defaultView.Audio(new URL('../07_AUDIO/'+id+'/'+cue+'.wav',import.meta.url).href);media.loop=cue==='thinking_loop';void services.audio.play(media);return true;}
