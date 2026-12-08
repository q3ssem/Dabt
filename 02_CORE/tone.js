// Functional interaction audio; playback ownership remains with AudioService.
function waveURL(length,sample,rate=8000){
 const bytes=new Uint8Array(44+length*2),v=new DataView(bytes.buffer);
 const str=(off,s)=>[...s].forEach((c,i)=>v.setUint8(off+i,c.charCodeAt(0)));
 str(0,'RIFF');v.setUint32(4,36+length*2,true);str(8,'WAVEfmt ');v.setUint32(16,16,true);v.setUint16(20,1,true);v.setUint16(22,1,true);v.setUint32(24,rate,true);v.setUint32(28,rate*2,true);v.setUint16(32,2,true);v.setUint16(34,16,true);str(36,'data');v.setUint32(40,length*2,true);
 for(let i=0;i<length;i++)v.setInt16(44+i*2,sample(i,rate),true);
 const binary=Array.from({length:Math.ceil(bytes.length/8192)},(_,i)=>String.fromCharCode(...bytes.subarray(i*8192,(i+1)*8192))).join('');
 return 'data:audio/wav;base64,'+btoa(binary);
}
const wave=(length,sample)=>new Audio(waveURL(length,sample));
const effectCache=new Map();
const EFFECT_RATE=22050;
function effect(key,seconds,sample){
 if(!effectCache.has(key)){if(effectCache.size>=32)effectCache.delete(effectCache.keys().next().value);effectCache.set(key,waveURL(Math.round(seconds*EFFECT_RATE),sample,EFFECT_RATE))}
 return new Audio(effectCache.get(key));
}
const envelope=(t,d,attack=.008)=>t<=0||t>=d?0:Math.min(1,t/attack)*Math.pow(1-t/d,2);
const bell=(t,f)=>.76*Math.sin(2*Math.PI*f*t)+.17*Math.sin(4*Math.PI*f*t)*Math.exp(-12*t)+.07*Math.sin(6*Math.PI*f*t)*Math.exp(-18*t);

// Original short feedback palette. Functional echo and note sequences below
// are intentionally kept byte-identical, including their research timing.
const PALETTE=Object.freeze({
 tap:{duration:.095,notes:[[0,440,.09,.15]]},
 error:{duration:.16,notes:[[0,247,.15,.14],[.04,196,.11,.07]]},
 hint:{duration:.23,notes:[[0,392,.15,.11],[.075,523.25,.15,.10]]},
 success:{duration:.38,notes:[[0,392,.21,.10],[.075,493.88,.23,.10],[.15,587.33,.22,.12]]}
});
export function interactionTone(kind='tap'){
 const key=Object.hasOwn(PALETTE,kind)?kind:'tap',p=PALETTE[key];
 return effect(key,p.duration,(i,rate)=>{
  const time=i/rate;let sum=0;
  for(const [start,f,d,gain] of p.notes){const t=time-start;sum+=gain*envelope(t,d)*bell(t,f)}
  return Math.round(32767*Math.max(-.5,Math.min(.5,sum)));
 });
}
export function pluckTone(hz){
 if(!Number.isFinite(hz)||hz<50||hz>2000)return null;
 return effect('pluck:'+hz,.44,(i,rate)=>{
  const t=i/rate;if(t>=.32)return 0;
  const g=envelope(t,.32,.006),p=2*Math.PI*hz*t;
  // Shared envelope and harmonics across all strings; same pitch and 440ms slot.
  return Math.round(32767*.17*g*(.72*Math.sin(p)+.19*Math.sin(2*p)*Math.exp(-10*t)+.09*Math.sin(3*p)*Math.exp(-18*t)));
 });
}

export function echoTone(frequency, delaySeconds){
 const rate=8000;
 const delay=Math.round(delaySeconds*rate);
 const pulse=Math.round(.1*rate);
 const amplitude=(index,rate)=>index<0||index>=pulse?0:
  Math.sin(2*Math.PI*frequency*index/rate)*1460*Math.min(index/(rate*.01),(pulse-index)/(rate*.09));
 return wave(delay+pulse,(i,rate)=>amplitude(i,rate)+amplitude(i-delay,rate));
}

export function noteSequence(notes) {
 const step = 1600;
 return wave(notes.length * step, (sample, rate) => {
  const note = notes[Math.floor(sample / step)];
  if (!Number.isFinite(note) || note < 0 || note > 12) return 0;
  const time = (sample % step) / rate;
  const gain = Math.max(0, Math.min(time/.015, (.17-time)/.155));
  return Math.sin(2*Math.PI*220*2**(note/12)*time)*1800*gain;
 });
}

export function frequencySequence(frequencies) {
 const step = 3520;
 return wave(frequencies.length * step, (sample, rate) => {
  const hz = frequencies[Math.floor(sample / step)];
  if (!Number.isFinite(hz) || hz <= 0) return 0;
  const time = (sample % step) / rate;
  const gain = Math.max(0, Math.min(time / .015, (.32-time) / .305));
  return Math.sin(2*Math.PI*hz*time)*1800*gain;
 });
}
