// CRYSTAL II — original short, soft completion cues. No copyrighted recordings.
export const CUE_RATE=22050;
const motifs=Object.freeze({navigate:[[0,0,.085],[7,.025,.09]],back:[[7,0,.075],[0,.023,.075]],select:[[0,0,.065],[4,.02,.07]],stage:[[0,0,.29],[4,.105,.31],[7,.205,.38]],victory:[[0,0,.45],[4,.13,.44],[7,.26,.5],[12,.42,.59]]});
export function completionPCM(kind){
 const notes=motifs[kind];if(!notes)return null;
 const length=Math.ceil((Math.max(...notes.map(([_,s,d])=>s+d))+.025)*CUE_RATE);
 const samples=new Int16Array(length);
 for(let i=0;i<length;i++){
  let time=i/CUE_RATE,sum=0;
  for(const [note,start,duration] of notes){
   const t=time-start;if(t<=0||t>=duration)continue;
   const envelope=Math.min(1,t/.019)*Math.pow(1-t/duration,2.2);
   const f=293.6648*2**(note/12),phase=2*Math.PI*f*t;
   sum+=envelope*(.74*Math.sin(phase)+.18*Math.sin(2*phase)*Math.exp(-8*t)+.08*Math.sin(3*phase)*Math.exp(-13*t));
  }
  samples[i]=Math.round(Math.max(-1,Math.min(1,sum*(['navigate','back','select'].includes(kind)?.042:.105)))*32767);
 }
 return samples;
}
export function completionWav(kind){
 const pcm=completionPCM(kind);if(!pcm)return null;
 const b=new Uint8Array(44+pcm.length*2),v=new DataView(b.buffer);
 const tag=(i,s)=>[...s].forEach((c,j)=>v.setUint8(i+j,c.charCodeAt(0)));
 tag(0,'RIFF');v.setUint32(4,b.length-8,true);tag(8,'WAVE');tag(12,'fmt ');v.setUint32(16,16,true);v.setUint16(20,1,true);v.setUint16(22,1,true);v.setUint32(24,CUE_RATE,true);v.setUint32(28,CUE_RATE*2,true);v.setUint16(32,2,true);v.setUint16(34,16,true);tag(36,'data');v.setUint32(40,pcm.length*2,true);
 pcm.forEach((x,i)=>v.setInt16(44+i*2,x,true));return b;
}
const cache=new Map();
export function prepareCue(kind){
 if(!cache.has(kind)){
  const bytes=completionWav(kind);if(!bytes)return null;
  let binary='';for(let i=0;i<bytes.length;i+=8192)binary+=String.fromCharCode(...bytes.subarray(i,i+8192));
  cache.set(kind,'data:audio/wav;base64,'+btoa(binary));
 }
 return cache.get(kind);
}
export function completionMedia(kind){const url=prepareCue(kind);return url?new Audio(url):null;}
// Precompute short UI cues only. Never pre-play an audio clue or unlock audio by bypassing a gesture.
export function createShellSonic({audio,enabled,now=()=>performance.now(),makeMedia=completionMedia}){
 let last=-Infinity;
 return Object.freeze({play(kind){if(!['navigate','back','select'].includes(kind)||!enabled())return false;const at=now();if(at-last<90)return false;try{const media=makeMedia(kind);if(!media)return false;last=at;void audio.play(media);return true}catch{return false}},stop(){audio.stop()},reset(){audio.stop();last=-Infinity}});
}
